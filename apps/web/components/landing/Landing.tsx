"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { authClient } from "@repo/auth/client";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  Moon,
  Sun,
  List,
  Workflow,
  Pencil,
  X,
} from "lucide-react";
import { saveInquiry } from "./inquiry-handoff";
import { HostPreview } from "./HostPreview";
import { Workbench } from "./Workbench";
import { initialBrief, type Brief } from "./Specimen";
import { generalQuestion, questions, routes, type Project } from "./content";

const CreateInquiry = dynamic(() =>
  import("./CreateInquiry").then((module) => module.CreateInquiry),
);

const links = [
  ["Builder", "#studio"],
  ["Features", "/features"],
  ["Templates", "/templates"],
  ["Integrations", "/integrations"],
  ["Compare", "/compare"],
];

function Mark() {
  return (
    <Link href="/" className="rv-brand" aria-label="Riven home">
      <Image src="/riven-logo.webp" alt="" width={30} height={30} priority />
      Riven
    </Link>
  );
}

export function Landing() {
  const { data: session } = authClient.useSession();
  const [brief, setBrief] = useState(initialBrief);
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.rivenPage) return;
    const system = matchMedia("(prefers-color-scheme: dark)");
    root.dataset.rivenPage = system.matches ? "dark" : "light";
    try {
      const saved = localStorage.getItem("riven:page-theme");
      if (saved === "light" || saved === "dark") root.dataset.rivenPage = saved;
    } catch {
      // Keep the device preference.
    }
  }, []);
  const [listView, setListView] = useState(false);
  const followUp = brief.branching ? brief.prompts[brief.project] : generalQuestion;
  const response = brief.answers[brief.branching ? brief.project : "general"].trim();
  const [menu, setMenu] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const [editing, setEditing] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState("");
  const editTrigger = useRef<HTMLButtonElement>(null);
  const [host, setHost] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const hostTrigger = useRef<HTMLButtonElement>(null);
  const update = (patch: Partial<Brief>) => {
    setBrief((current) => ({ ...current, ...patch }));
    setDownloaded(false);
  };
  const closeHost = useCallback(() => {
    setHost(false);
    requestAnimationFrame(() => hostTrigger.current?.focus({ preventScroll: true }));
  }, []);
  const [handoffError, setHandoffError] = useState(false);
  const carryInquiry = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (session?.user) return;
    event.preventDefault();
    try {
      location.assign("/signup?inquiry=" + saveInquiry(brief));
    } catch {
      setHandoffError(true);
    }
  };
  const createLink = session?.user ? "/dashboard" : "/signup";
  useEffect(() => {
    if (!menu) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        toggle.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenu(false);
    };
    const resize = () => {
      if (window.innerWidth > 760) setMenu(false);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [menu]);

  function downloadBrief() {
    const question = brief.branching ? brief.prompts[brief.project] : generalQuestion;
    const answer = brief.answers[brief.branching ? brief.project : "general"].trim();
    const lines = [
      "Fieldwork Studio — Project inquiry",
      "",
      "Theme: " + brief.theme,
      "Layout: " + (brief.classic ? "Classic" : "Conversational"),
      "",
      "What are we making?",
      brief.project,
      "",
      question,
      answer || "(Unanswered)",
      ...(brief.contactField ? ["Contact name", brief.contactName || "(Unanswered)"] : []),
      "",
      "Form structure",
      "Project type: Identity / Website",
      ...(brief.branching
        ? Object.entries(brief.prompts).map(([value, prompt]) => value + " → " + prompt)
        : [generalQuestion]),
    ];
    const url = URL.createObjectURL(
      new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "fieldwork-project-brief.txt";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true);
  }

  return (
    <div className="rv">
      {handoffError && (
        <p role="alert">
          Your browser could not save this configuration. Enable session storage and try again, or{" "}
          <a href="/signup">start with a blank workspace</a>.
        </p>
      )}
      <a href="#main" className="rv-skip">
        Skip to content
      </a>
      <header className="rv-header rv-wrap" ref={header}>
        <Mark />
        <nav aria-label="Main navigation" className="rv-desktop-nav">
          {links.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="rv-header-actions">
          <button
            className="rv-mode"
            aria-label="Switch landing page theme"
            onClick={(event) => {
              const root = document.documentElement;
              const dark = getComputedStyle(event.currentTarget).colorScheme === "dark";
              root.dataset.rivenPage = dark ? "light" : "dark";
              try {
                localStorage.setItem("riven:page-theme", root.dataset.rivenPage);
              } catch {
                // The switch still works when storage is disabled.
              }
            }}
          >
            <Moon size={18} aria-hidden="true" />
            <Sun size={19} aria-hidden="true" />
            <span className="rv-sr" aria-live="polite">
              <span>Light mode</span>
              <span>Dark mode</span>
            </span>
          </button>
          {!session?.user && (
            <a className="rv-signin" href="/login">
              Sign in
            </a>
          )}
          <a className="rv-nav-cta" href={createLink} onClick={carryInquiry}>
            {session?.user ? "Workspace" : "Get started"} <ArrowUpRight size={15} />
          </a>
          <button
            ref={toggle}
            className="rv-menu-toggle"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            aria-controls="rv-mobile-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          onClick={() => setMenu(false)}
          aria-label="Mobile navigation"
          id="rv-mobile-nav"
          hidden={!menu}
        >
          {[...links, ...(session?.user ? [] : [["Sign in", "/login"]])].map(([label, href]) => (
            <a key={href} href={href}>
              {label}
              <ArrowUpRight size={15} />
            </a>
          ))}
        </nav>
      </header>
      <main id="main">
        <div className="rv-opening rv-wrap">
          <section className="rv-lead" aria-labelledby="rv-title">
            <h1 id="rv-title">
              Let answers
              <br />
              <span>shape the form.</span>
            </h1>
            <div className="rv-lead-copy">
              <p>
                Riven is a visual form builder. Drag fields into place, branch on answers, and embed
                the finished form on your site.
              </p>
              <div className="rv-cta-row">
                <a
                  className="rv-primary"
                  href={session?.user ? "#create" : "/signup"}
                  onClick={carryInquiry}
                >
                  Create a form <ArrowUpRight size={16} />
                </a>
                <a className="rv-text-link" href="#studio">
                  Try the builder <ArrowDown size={14} />
                </a>
              </div>
            </div>
          </section>
          <Workbench brief={brief} update={update} download={downloadBrief} />
        </div>
        <section className="rv-story" id="logic">
          <div className="rv-wrap rv-story-grid">
            <div className="rv-story-copy">
              <h2>
                One question.
                <br />
                Two paths.
              </h2>
              <p>
                In the editor, drag fields into order. Switch to Flow Builder to connect each answer
                to the question it unlocks.
              </p>
              <p>
                Choose Website or Identity here. Edit the follow-up, then try that path in the form
                above.
              </p>
              <a
                href="#studio"
                className="rv-sub-link"
                onClick={() => update({ step: 1, done: false })}
              >
                Answer this question <ArrowRight size={15} />
              </a>
            </div>
            <div className="rv-rule">
              <div className="rv-rule-head">
                <div className="rv-views" role="group" aria-label="Builder view">
                  <button aria-pressed={!listView} onClick={() => setListView(false)}>
                    <Workflow size={16} /> Flow
                  </button>
                  <button aria-pressed={listView} onClick={() => setListView(true)}>
                    <List size={16} /> Fields
                  </button>
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={brief.branching}
                    onChange={(e) => {
                      setEditing(false);
                      update({ branching: e.target.checked, done: false });
                    }}
                  />{" "}
                  Apply rule
                </label>
              </div>
              <div className="rv-flow">
                {listView ? (
                  <ol className="rv-fields">
                    <li>
                      <small>Single choice</small>What are we making?
                    </li>
                    {brief.branching ? (
                      (Object.keys(routes) as Project[]).map((project) => (
                        <li key={project}>
                          <button
                            aria-pressed={project === brief.project}
                            onClick={() => {
                              setEditing(false);
                              update({ project, done: false });
                            }}
                          >
                            <small>Long text · If {project}</small>
                            {brief.prompts[project]}
                          </button>
                        </li>
                      ))
                    ) : (
                      <li>
                        <small>Long text</small>
                        {generalQuestion}
                      </li>
                    )}
                    {brief.contactField && (
                      <li>
                        <small>Short text · Optional</small>Contact name
                      </li>
                    )}
                    <li>
                      <button
                        className="rv-add"
                        onClick={() => update({ contactField: !brief.contactField, done: false })}
                      >
                        {brief.contactField ? "Remove contact name" : "+ Add contact name"}
                      </button>
                    </li>
                  </ol>
                ) : (
                  <>
                    <span className="rv-root-node">What are we making?</span>
                    <div className="rv-route-options">
                      {(Object.keys(routes) as Project[]).map((p) => (
                        <button
                          key={p}
                          aria-pressed={brief.project === p}
                          onClick={() => {
                            setEditing(false);
                            update({ project: p, done: false });
                          }}
                        >
                          <span className="rv-node-title">
                            {p}
                            {brief.project === p && <Check size={14} />}
                          </span>
                          <span className="rv-node-question">
                            {brief.branching ? brief.prompts[p] : generalQuestion}
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {editing && brief.branching ? (
                  <form
                    className="rv-edit-prompt"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!draftPrompt.trim()) return;
                      update({
                        prompts: { ...brief.prompts, [brief.project]: draftPrompt.trim() },
                        done: false,
                      });
                      setEditing(false);
                      requestAnimationFrame(() => editTrigger.current?.focus());
                    }}
                  >
                    <input
                      autoFocus
                      aria-label="Follow-up question"
                      maxLength={100}
                      value={draftPrompt}
                      onChange={(e) => setDraftPrompt(e.target.value)}
                      required
                    />
                    <button disabled={!draftPrompt.trim()}>Save</button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        requestAnimationFrame(() => editTrigger.current?.focus());
                      }}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="rv-sr" aria-live="polite">
                      {brief.project} follow-up:{" "}
                      {brief.branching ? brief.prompts[brief.project] : generalQuestion}
                    </span>
                    {brief.branching && (
                      <button
                        className="rv-edit-trigger"
                        ref={editTrigger}
                        onClick={() => {
                          setDraftPrompt(brief.prompts[brief.project]);
                          setEditing(true);
                        }}
                      >
                        <Pencil size={13} /> Edit question
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
        <section className="rv-embed rv-wrap" id="developer-embed">
          <div className="rv-story-copy">
            <h2>
              Your form,
              <br />
              on your site.
            </h2>
            <p>
              Preview both paths before you publish. Share a direct link or paste the iframe into
              your site. Try your inquiry to see how it fits inside a studio’s contact page.
            </p>
            <button
              className="rv-secondary"
              onClick={(e) => {
                hostTrigger.current = e.currentTarget;
                setHost(true);
              }}
            >
              Open site preview <ArrowUpRight size={16} />
            </button>
            <Link prefetch={false} className="rv-sub-link" href="/integrations">
              Integration guides <ArrowRight size={14} />
            </Link>
          </div>
          <button
            type="button"
            className="rv-publication"
            onClick={(e) => {
              hostTrigger.current = e.currentTarget;
              setHost(true);
            }}
          >
            <span className="rv-pub-header">
              <span>Fieldwork Studio</span>
              <span>Inquiries</span>
            </span>
            <span className="rv-pub-title">Work with us.</span>
            <span className="rv-pub-entry">
              <span>Project inquiry</span>
              <ArrowUpRight size={22} />
            </span>
          </button>
        </section>
        <section className="rv-wrap rv-story-grid rv-results" aria-labelledby="rv-results-title">
          <div className="rv-story-copy">
            <h2 id="rv-results-title">
              From answer
              <br />
              to brief.
            </h2>
            <p>
              Search submissions in your workspace, open a response to read the details, or export
              the results as CSV, Excel or JSON.
            </p>
            <p>This sample uses your answers from the preview. They stay in this tab.</p>
            <a
              className="rv-sub-link"
              href="#studio"
              onClick={() => update({ step: 1, done: false })}
            >
              {response ? "Edit your answer" : "Try your own answer"} <ArrowRight size={15} />
            </a>
          </div>
          <div className="rv-receipt">
            <header>
              Project inquiry <span>Response preview</span>
            </header>
            <dl>
              <dt>What are we making?</dt>
              <dd>{brief.project}</dd>
              <dt>{followUp}</dt>
              <dd>{response || "Awaiting your answer"}</dd>
              {brief.contactField && (
                <>
                  <dt>Contact name</dt>
                  <dd>{brief.contactName.trim() || "Unanswered"}</dd>
                </>
              )}
            </dl>
            <button className="rv-text-link" onClick={downloadBrief}>
              Download example brief <ArrowDown size={15} />
            </button>
          </div>
        </section>
        <section className="rv-library rv-wrap" aria-labelledby="library-heading">
          <div>
            <h2 id="library-heading">Start with a working form.</h2>
            <p>Choose a starting point and make it yours in the builder.</p>
          </div>
          <nav aria-label="Starter templates">
            {[
              ["Client inquiries", "contact-form"],
              ["Customer feedback", "customer-feedback"],
              ["Event registration", "event-registration"],
            ].map(([name, slug]) => (
              <Link key={slug} prefetch={false} href={"/templates/" + slug}>
                {name}
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </nav>
        </section>
        <section id="faq" className="rv-faq rv-wrap">
          <h2>Common questions</h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={17} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="rv-close" id="create">
          <div className="rv-wrap">
            <h2>Make this inquiry yours.</h2>
            <div className="rv-cta-row">
              {session?.user ? (
                <CreateInquiry brief={brief} />
              ) : (
                <Link prefetch={false} className="rv-primary" href="/signup" onClick={carryInquiry}>
                  Create this draft <ArrowUpRight size={17} />
                </Link>
              )}
              <span className="rv-note">
                Keep your questions, layout and rules. Sample answers stay out of the draft.
              </span>
            </div>
            <span className="rv-sr" role="status">
              {downloaded && "Your example brief has been downloaded."}
            </span>
          </div>
        </section>
      </main>
      <footer className="rv-footer rv-wrap">
        <Mark />
        <nav aria-label="Footer navigation">
          {[
            ...links,
            ["Security", "/security"],
            ["Privacy", "/privacy"],
            ["Terms", "/terms"],
            ["Contact", "mailto:amankrdev28@gmail.com"],
          ].map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </footer>
      {host && <HostPreview brief={brief} update={update} close={closeHost} />}
    </div>
  );
}
