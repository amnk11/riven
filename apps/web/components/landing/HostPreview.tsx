"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Specimen, type Brief, type Update } from "./Specimen";

const frameDocument =
  '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fieldwork project inquiry</title></head><body style="margin:0"><main class="rv rv-frame"></main></body></html>';

export function HostPreview({
  brief,
  update,
  close,
}: {
  brief: Brief;
  update: Update;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [mount, setMount] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    if (!mount) return;
    const observer = new ResizeObserver(() => {
      if (frame.current)
        frame.current.style.height = Math.ceil(mount.getBoundingClientRect().height) + "px";
    });
    observer.observe(mount);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    mount.ownerDocument.addEventListener("keydown", escape);
    return () => {
      observer.disconnect();
      mount.ownerDocument.removeEventListener("keydown", escape);
    };
  }, [mount, close]);
  return (
    <dialog
      ref={dialog}
      className="rv-host-dialog"
      aria-labelledby="host-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="rv-host-bar">
        <strong id="host-title">Embedded site preview</strong>
        <button aria-label="Close site preview" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <div className="rv-host-page">
        <div className="rv-host-brand">
          Fieldwork <i>Studio</i>
        </div>
        <p>Independent identity &amp; web design</p>
        <hr />
        <h3>Work with us.</h3>
        <p>Tell us a little about your next project.</p>
        <iframe
          title="Fieldwork project inquiry"
          ref={frame}
          srcDoc={frameDocument}
          onLoad={(e) => {
            const doc = e.currentTarget.contentDocument;
            if (!doc) return;
            document
              .querySelectorAll('link[rel="stylesheet"],style')
              .forEach((node) => doc.head.appendChild(node.cloneNode(true)));
            setMount(doc.querySelector("main"));
          }}
        />
        {mount && createPortal(<Specimen brief={brief} update={update} />, mount)}
      </div>
    </dialog>
  );
}
