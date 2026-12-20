"use client";

import { useTheme } from "next-themes";
import { useState, useCallback, useEffect, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { StartNode } from "./StartNode";
import { QuestionNode } from "./QuestionNode";
import { SubmitNode } from "./SubmitNode";
import { FlowToolbar } from "./FlowToolbar";
import { NodeContextMenu } from "./NodeContextMenu";
import { type FieldRowData, type FieldType } from "../types";

export interface VisualFlowData {
  positions?: Record<string, { x: number; y: number }>;
  edges?: Edge[];
}

export interface QuestionNodeData {
  id?: string;
  label?: string;
  type?: FieldType;
  isRequired?: boolean;
  logicRulesCount?: number;
  visibilityRulesCount?: number;
}

const nodeTypes = {
  start: StartNode,
  question: QuestionNode,
  submit: SubmitNode,
} as const;

interface FlowCanvasInnerProps {
  fields: FieldRowData[];
  selectedFieldId: string | null;
  onSelectField: (id: string | null) => void;
  onAddField: (type: FieldType) => void;
  onDeleteField: (id: string) => void;
  onDuplicateField?: (id: string) => void;
  onSaveVisualFlow?: (flowData: VisualFlowData) => void;
  savedVisualFlow?: VisualFlowData | null;
  onReorderFields?: (reorderedIds: string[], movedFieldId: string) => Promise<void>;
}

function FlowCanvasInner({
  fields,
  selectedFieldId,
  onSelectField,
  onAddField,
  onDeleteField,
  onDuplicateField,
  onSaveVisualFlow,
  savedVisualFlow,
  onReorderFields,
}: FlowCanvasInnerProps) {
  const { resolvedTheme } = useTheme();
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  const [menu, setMenu] = useState<{ x: number; y: number; nodeId: string } | null>(null);

  // Compute Initial Nodes & Edges from fields & saved positions
  const initialNodes = useMemo<Node[]>(() => {
    const savedPositions: Record<string, { x: number; y: number }> =
      savedVisualFlow?.positions || {};

    const startPos = savedPositions["start"] || { x: 50, y: 200 };
    const nodesList: Node[] = [
      {
        id: "start",
        type: "start",
        position: startPos,
        data: {},
        deletable: false,
      },
    ];

    const sortedFields = [...fields].sort(
      (a, b) => parseFloat(a.index) - parseFloat(b.index)
    );

    sortedFields.forEach((field, i) => {
      const defaultPos = { x: 320 + i * 300, y: 200 };
      const pos = savedPositions[field.id] || defaultPos;

      nodesList.push({
        id: field.id,
        type: "question",
        position: pos,
        data: {
          id: field.id,
          label: field.label,
          type: field.type,
          isRequired: field.isRequired,
          logicRulesCount: field.logicRules?.length || 0,
          visibilityRulesCount: field.visibilityRules?.length || 0,
        },
        selected: field.id === selectedFieldId,
      });
    });

    const lastX = 320 + sortedFields.length * 300;
    const submitPos = savedPositions["submit"] || { x: Math.max(lastX, 620), y: 200 };
    nodesList.push({
      id: "submit",
      type: "submit",
      position: submitPos,
      data: {},
      deletable: false,
    });

    return nodesList;
  }, [fields, selectedFieldId, savedVisualFlow]);

  const initialEdges = useMemo<Edge[]>(() => {
    const sortedFields = [...fields].sort(
      (a, b) => parseFloat(a.index) - parseFloat(b.index)
    );

    const edgesList: Edge[] = [];
    if (sortedFields.length === 0) {
      edgesList.push({
        id: "e-start-submit",
        source: "start",
        target: "submit",
        type: "smoothstep",
        animated: true,
        style: { stroke: "#10b981", strokeWidth: 2 },
      });
    } else {
      // Connect Start -> First Field
      edgesList.push({
        id: `e-start-${sortedFields[0]!.id}`,
        source: "start",
        target: sortedFields[0]!.id,
        type: "smoothstep",
        animated: true,
        style: { stroke: "#10b981", strokeWidth: 2 },
      });

      // Connect Sequential Questions
      for (let i = 0; i < sortedFields.length - 1; i++) {
        edgesList.push({
          id: `e-${sortedFields[i]!.id}-${sortedFields[i + 1]!.id}`,
          source: sortedFields[i]!.id,
          target: sortedFields[i + 1]!.id,
          type: "smoothstep",
          animated: true,
          style: { stroke: "var(--muted-foreground)", strokeWidth: 2 },
        });
      }

      // Connect Last Field -> Submit
      const lastField = sortedFields[sortedFields.length - 1]!;
      edgesList.push({
        id: `e-${lastField.id}-submit`,
        source: lastField.id,
        target: "submit",
        type: "smoothstep",
        animated: true,
        style: { stroke: "#818cf8", strokeWidth: 2 },
      });
    }

    // Add visual purple branching wire edges for logic rules
    sortedFields.forEach((field) => {
      const rules = field.logicRules;
      if (rules && rules.length > 0) {
        rules.forEach((r, rIdx) => {
          if (r.targetFieldId) {
            const targetId = r.targetFieldId === "submit" ? "submit" : r.targetFieldId;
            edgesList.push({
              id: `e-logic-${field.id}-${targetId}-${rIdx}`,
              source: field.id,
              target: targetId,
              type: "smoothstep",
              label: `IF "${r.value || '...'}"`,
              animated: true,
              style: { stroke: "#a855f7", strokeWidth: 2.5 },
              labelStyle: { fill: "#c084fc", fontWeight: 700, fontSize: 10 },
              labelBgStyle: { fill: "#130c27", fillOpacity: 0.95, stroke: "#7e22ce", strokeWidth: 1 },
              labelBgPadding: [6, 4],
              labelBgBorderRadius: 6,
            });
          }
        });
      }
    });

    // Add visual blue edges for visibility rules
    sortedFields.forEach((field) => {
      const vRules = field.visibilityRules;
      if (vRules && vRules.length > 0) {
        vRules.forEach((vr, vIdx) => {
          if (vr.sourceFieldId) {
            edgesList.push({
              id: `e-vis-${vr.sourceFieldId}-${field.id}-${vIdx}`,
              source: vr.sourceFieldId,
              target: field.id,
              label: `SHOW IF ${vr.operator.replace("_", " ")}`,
              animated: true,
              style: { stroke: "#3b82f6", strokeWidth: 2, strokeDasharray: "4 4" },
              labelStyle: { fill: "#60a5fa", fontWeight: 600, fontSize: 9 },
              labelBgStyle: { fill: "#0f172a", fillOpacity: 0.9, borderRadius: "6px" },
            });
          }
        });
      }
    });

    return edgesList;
  }, [fields]);

  // The full graph can span thousands of pixels. Start with a readable question on phones.
  const [focusQuestion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
  );
  const firstQuestion = initialNodes.find(node => node.selected) ?? initialNodes[1];
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync state when fields change while preserving user-dragged node positions
  useEffect(() => {
    setNodes((prevNodes) => {
      const prevPositionMap = new Map(prevNodes.map((n) => [n.id, n.position]));
      return initialNodes.map((node) => {
        const existingPos = prevPositionMap.get(node.id);
        if (existingPos && node.id !== "start" && node.id !== "submit") {
          return { ...node, position: existingPos };
        }
        return node;
      });
    });
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  // Handle Edge Connection
  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: "var(--muted-foreground)", strokeWidth: 2 },
          },
          eds
        )
      ),
    [setEdges]
  );

  // Auto Layout Nodes
  const handleAutoLayout = useCallback(() => {
    const sortedFields = [...fields].sort(
      (a, b) => parseFloat(a.index) - parseFloat(b.index)
    );

    const newNodes = nodes.map((node) => {
      if (node.id === "start") {
        return { ...node, position: { x: 50, y: 200 } };
      }
      if (node.id === "submit") {
        return { ...node, position: { x: 320 + sortedFields.length * 300, y: 200 } };
      }
      const idx = sortedFields.findIndex((f) => f.id === node.id);
      if (idx !== -1) {
        return { ...node, position: { x: 320 + idx * 300, y: 200 } };
      }
      return node;
    });

    setNodes(newNodes);
    setTimeout(() => fitView({ padding: 0.2, duration: 400 }), 50);
  }, [fields, nodes, setNodes, fitView]);

  // Selection Handler
  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setMenu(null);
      if (node.id !== "start" && node.id !== "submit") {
        onSelectField(node.id);
      } else {
        onSelectField(null);
      }
    },
    [onSelectField]
  );

  // Node Context Menu
  const handleNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      if (node.id === "start" || node.id === "submit") return;

      setMenu({
        x: event.clientX,
        y: event.clientY,
        nodeId: node.id,
      });
    },
    []
  );

  // Save Node Positions & Reorder if X-axis order changes
  const handleNodeDragStop = useCallback(
    async (_: MouseEvent | TouchEvent, node: Node) => {
      if (onSaveVisualFlow) {
        const positions: Record<string, { x: number; y: number }> = {};
        nodes.forEach((n) => {
          positions[n.id] = n.position;
        });
        onSaveVisualFlow({ positions, edges });
      }

      if (onReorderFields && node && node.id !== "start" && node.id !== "submit") {
        const questionNodes = nodes
          .filter((n) => n.id !== "start" && n.id !== "submit")
          .sort((a, b) => a.position.x - b.position.x);

        const currentSortedFieldIds = [...fields]
          .sort((a, b) => parseFloat(a.index) - parseFloat(b.index))
          .map((f) => f.id);

        const newSortedNodeIds = questionNodes.map((n) => n.id);

        if (newSortedNodeIds.join(",") !== currentSortedFieldIds.join(",")) {
          await onReorderFields(newSortedNodeIds, node.id);
        }
      }
    },
    [nodes, edges, fields, onSaveVisualFlow, onReorderFields]
  );

  // Search Filter Handler
  const handleSearchChange = useCallback(
    (query: string) => {
      if (!query.trim()) return;
      const target = nodes.find((n) => {
        const data = n.data as QuestionNodeData | undefined;
        const label = data?.label || "";
        return label.toLowerCase().includes(query.toLowerCase());
      });

      if (target) {
        onSelectField(target.id);
      }
    },
    [nodes, onSelectField]
  );

  return (
    <div className="relative size-full bg-background overflow-hidden">
      <FlowToolbar
        onAddQuestion={onAddField}
        onZoomIn={() => zoomIn({ duration: 300 })}
        onZoomOut={() => zoomOut({ duration: 300 })}
        onFitView={() => fitView({ duration: 400, padding: 0.2 })}
        onAutoLayout={handleAutoLayout}
        onSearchChange={handleSearchChange}
        onDeleteSelected={() => {
          if (selectedFieldId) onDeleteField(selectedFieldId);
        }}
        hasSelection={!!selectedFieldId}
      />

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onNodeContextMenu={handleNodeContextMenu}
        onNodeDragStop={handleNodeDragStop}
        fitView
        minZoom={0.1}
        fitViewOptions={focusQuestion && firstQuestion
          ? { nodes: [firstQuestion], padding: 0.22, maxZoom: 1.15 }
          : undefined}
        colorMode={resolvedTheme === "dark" ? "dark" : "light"}
        className="bg-background"
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="var(--input)" />
        <Controls showInteractive={false} className="!hidden lg:!block !bg-card !border-border !rounded-xl overflow-hidden !fill-foreground" />
        <MiniMap
          nodeColor={(node) => {
            if (node.type === "start") return "#10b981";
            if (node.type === "submit") return "var(--studio-brand)";
            return "var(--muted-foreground)";
          }}
          className="!hidden lg:!block !bg-card !border-border !rounded-xl overflow-hidden"
          maskColor="color-mix(in srgb, var(--background) 80%, transparent)"
        />
      </ReactFlow>

      {menu && (
        <NodeContextMenu
          x={menu.x}
          y={menu.y}
          nodeId={menu.nodeId}
          onEdit={(id) => onSelectField(id)}
          onDuplicate={(id) => onDuplicateField?.(id)}
          onDelete={(id) => onDeleteField(id)}
          onClose={() => setMenu(null)}
        />
      )}
    </div>
  );
}

export function FlowCanvas(props: FlowCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
