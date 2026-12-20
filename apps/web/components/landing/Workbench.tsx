"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  GripVertical,
  LayoutPanelLeft,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Specimen, type Brief, type Update } from "./Specimen";
import type { Theme } from "./content";

const themes: Theme[] = ["Landscape", "Sketch", "Neo"];
const fieldType = "application/x-riven-studio-field";

export function Workbench({
  brief,
  update,
  download,
}: {
  brief: Brief;
  update: Update;
  download: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const setContact = (included: boolean) => update({ contactField: included, done: false });
  return (
    <section
      id="studio"
      className="rv-workbench"
      aria-labelledby="rv-workbench-title"
      tabIndex={-1}
    >
      <header className="rv-bench-bar">
        <div>
          <LayoutPanelLeft size={18} aria-hidden="true" />
          <span>Form studio</span>
          <span aria-hidden="true">/</span>
          <h2 id="rv-workbench-title">Project inquiry</h2>
        </div>
        <button
          className="rv-inspector-toggle"
          aria-expanded={expanded}
          aria-controls="rv-inspector"
          onClick={() => setExpanded(!expanded)}
        >
          <SlidersHorizontal size={15} /> Settings
        </button>
        <a href="#logic" className="rv-flow-link">
          Question flow <ChevronDown size={14} />
        </a>
      </header>
      <div className="rv-work-area">
        <aside
          className="rv-inspector"
          id="rv-inspector"
          data-expanded={expanded}
          aria-label="Form settings"
        >
          <fieldset>
            <legend>Appearance</legend>
            {themes.map((theme) => (
              <button
                className="rv-theme-choice"
                key={theme}
                aria-pressed={brief.theme === theme}
                onClick={() => update({ theme })}
              >
                <i data-theme={theme} aria-hidden="true" />
                {theme}
                {brief.theme === theme && <Check size={14} />}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>Layout</legend>
            <div className="rv-switch">
              {[false, true].map((classic) => (
                <button
                  key={String(classic)}
                  aria-pressed={brief.classic === classic}
                  onClick={() => update({ classic })}
                >
                  {classic ? "Classic" : "Step by step"}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Fields</legend>
            <button
              className="rv-field-tool"
              draggable={!brief.contactField}
              aria-pressed={brief.contactField}
              onDragStart={(e) => {
                e.dataTransfer.setData(fieldType, "contact");
                setDragging(true);
              }}
              onDragEnd={() => setDragging(false)}
              onClick={() => setContact(!brief.contactField)}
            >
              <GripVertical size={15} />
              <span>Contact name</span>
              {brief.contactField ? <X size={15} /> : <Plus size={15} />}
            </button>
            <p role="status">
              {brief.contactField
                ? "Added to the project details step."
                : "Click to add, or drag onto the form."}
            </p>
          </fieldset>
        </aside>
        <div
          className="rv-proof"
          data-dragging={dragging}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes(fieldType)) e.preventDefault();
          }}
          onDrop={(e) => {
            if (e.dataTransfer.getData(fieldType) === "contact") {
              e.preventDefault();
              setDragging(false);
              setContact(true);
            }
          }}
        >
          <Specimen brief={brief} update={update} onDownload={download} />
        </div>
      </div>
    </section>
  );
}
