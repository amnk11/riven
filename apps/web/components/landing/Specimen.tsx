"use client";

import { getImageProps } from "next/image";
import mobileLandscape from "./inquiry-landscape-mobile.avif";
import { NeoButton } from "~/components/public-form/NeoBrutalistPrimitives";
import { SketchButton } from "~/components/public-form/SketchPrimitives";
import { useEffect, useRef } from "react";
import { ArrowRight, Check, CornerDownLeft, Feather, Globe, Layers } from "lucide-react";
import { generalQuestion, routes, type Project, type Theme } from "./content";

export interface Brief {
  contactField: boolean;
  contactName: string;
  prompts: Record<Project, string>;
  theme: Theme;
  classic: boolean;
  branching: boolean;
  project: Project;
  answers: Record<Project | "general", string>;
  step: number;
  done: boolean;
}
export const initialBrief: Brief = {
  contactField: false,
  contactName: "",
  prompts: { ...routes },
  theme: "Landscape",
  classic: false,
  branching: true,
  project: "Identity",
  answers: { Identity: "", Website: "", general: "" },
  step: 0,
  done: false,
};
export type Update = (patch: Partial<Brief>) => void;

export function Specimen({
  brief,
  update,
  onDownload,
}: {
  brief: Brief;
  update: Update;
  onDownload?: () => void;
}) {
  const { theme, classic, project, branching, answers, step, done } = brief;
  const key = branching ? project : "general";
  const titleRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (moveFocus.current) {
      (done || step === 0 ? titleRef.current : inputRef.current)?.focus({ preventScroll: true });
      moveFocus.current = false;
    }
  }, [step, done]);

  const submitLabel = classic || step === 1 ? "Finish preview" : "Continue";
  return (
    <div className="rv-specimen" data-look={theme}>
      <div className="rv-art">
        {theme === "Landscape" && (
          <picture>
            <source media="(max-width: 500px)" srcSet={mobileLandscape.src} />
            {/* getImageProps supplies the optimized desktop sources for this art-directed picture. */}
            <img {...getImageProps({
              src: "/japnese-bg-desktop.webp", alt: "", fill: true, loading: "eager",
              fetchPriority: "high", sizes: "(max-width: 1000px) 34vw, (max-width: 1500px) 36vw, 510px",
            }).props} />
          </picture>
        )}
        <span>Fieldwork Studio</span>
        {theme === "Sketch" && <Feather aria-hidden="true" />}
      </div>
      <form
        className="rv-paper"
        onSubmit={(event) => {
          event.preventDefault();
          if (!classic && step === 0) {
            moveFocus.current = true;
            update({ step: 1 });
            return;
          }
          if (!answers[key].trim()) {
            inputRef.current?.setCustomValidity("Add a few words about the project.");
            inputRef.current?.reportValidity();
            return;
          }
          moveFocus.current = true;
          update({ done: true });
        }}
      >
        <div className="rv-form-kicker">
          Project inquiry{" "}
          <span>{done ? "Complete" : classic ? "Full form" : `0${step + 1} / 02`}</span>
        </div>
        <h3 tabIndex={-1} ref={titleRef}>
          {done
            ? "Brief complete."
            : classic || step === 0
              ? "What are we making?"
              : branching
                ? brief.prompts[project]
                : generalQuestion}
        </h3>
        {done ? (
          <>
            <p>Your preview is complete. Answers stayed in this tab.</p>
            <button
              type="button"
              className="rv-submit"
              onClick={() => {
                moveFocus.current = true;
                update({ done: false, step: 0 });
              }}
            >
              Edit answers <CornerDownLeft size={15} />
            </button>
            {onDownload && (
              <button type="button" className="rv-save-result" onClick={onDownload}>
                Download this brief
              </button>
            )}
          </>
        ) : (
          <>
            {(classic || step === 0) && (
              <fieldset aria-label="Project type" className="rv-choices">
                {(Object.keys(routes) as Project[]).map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="project"
                      checked={project === value}
                      onChange={() => update({ project: value })}
                    />
                    {value === "Identity" ? <Layers size={15} /> : <Globe size={15} />} {value}
                    {project === value && <Check size={14} />}
                  </label>
                ))}
              </fieldset>
            )}
            {(classic || step === 1) && (
              <label className="rv-answer">
                {classic && (branching ? brief.prompts[project] : generalQuestion)}
                <textarea
                  key={key}
                  ref={inputRef}
                  aria-label={branching ? brief.prompts[project] : generalQuestion}
                  required
                  maxLength={1200}
                  rows={2}
                  value={answers[key]}
                  placeholder="A few words about your project…"
                  onChange={(e) => {
                    e.target.setCustomValidity("");
                    update({ answers: { ...answers, [key]: e.target.value } });
                  }}
                />
              </label>
            )}
            {brief.contactField && (classic || step === 1) && (
              <label className="rv-answer">
                Contact name (optional)
                <input
                  autoComplete="name"
                  name="contactName"
                  value={brief.contactName}
                  maxLength={100}
                  onChange={(e) => update({ contactName: e.target.value })}
                />
              </label>
            )}
            <div className="rv-form-actions">
              {theme === "Neo" ? (
                <NeoButton type="submit" icon={<ArrowRight size={15} />}>
                  {submitLabel}
                </NeoButton>
              ) : theme === "Sketch" ? (
                <SketchButton type="submit">{submitLabel}</SketchButton>
              ) : (
                <button className="rv-submit">
                  {submitLabel} <ArrowRight size={15} />
                </button>
              )}
              {step === 1 && !classic && (
                <button
                  type="button"
                  onClick={() => {
                    moveFocus.current = true;
                    update({ step: 0 });
                  }}
                >
                  Back
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </div>
  );
}
