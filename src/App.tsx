import { useEffect, useMemo, useState } from "react";
import { marked } from "marked";
import {
  type AppData,
  type Project,
  type Thought,
  emptyData,
  loadApiKey,
  loadData,
  newId,
  now,
  saveApiKey,
  saveData,
} from "./lib/store";
import { buildKickoffPrompt, organizeThought, type OrganizeResult } from "./lib/claude";
import { useVoice } from "./lib/useVoice";
import "./App.css";

type View = { name: "inbox" } | { name: "projects" } | { name: "project"; id: string } | { name: "settings" };

// Escape any raw HTML in Claude's markdown so it renders as text.
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
marked.use({ renderer: { html: ({ text }) => escapeHtml(text) } });

function stage(readiness: number) {
  if (readiness >= 70) return "Ready to build";
  if (readiness >= 30) return "Taking shape";
  return "Spark";
}

function firstCodeBlock(md: string) {
  const m = md.match(/```[a-zA-Z]*\n([\s\S]*?)```/);
  return m ? m[1].trim() : md;
}

const timeAgo = (iso: string) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString();
};

export default function App() {
  const [data, setData] = useState<AppData>(loadData);
  const [apiKey, setApiKey] = useState(loadApiKey);
  const [view, setView] = useState<View>({ name: "inbox" });
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");

  useEffect(() => saveData(data), [data]);

  const markBusy = (id: string, on: boolean) =>
    setBusy((b) => {
      const n = new Set(b);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });

  function applyOrganize(thoughtId: string, r: OrganizeResult) {
    setData((d) => {
      let projects = d.projects;
      let projectId = projects.some((p) => p.id === r.project_id) ? r.project_id : "";
      if (!projectId) {
        const p: Project = {
          id: newId(),
          name: r.new_project_name || "Untitled idea",
          summary: r.updated_summary,
          openQuestions: r.open_questions,
          readiness: r.readiness,
          createdAt: now(),
          updatedAt: now(),
        };
        projectId = p.id;
        projects = [p, ...projects];
      } else {
        projects = projects.map((p) =>
          p.id === projectId
            ? { ...p, summary: r.updated_summary, openQuestions: r.open_questions, readiness: r.readiness, updatedAt: now() }
            : p,
        );
      }
      return {
        ...d,
        projects,
        thoughts: d.thoughts.map((t) => (t.id === thoughtId ? { ...t, projectId } : t)),
      };
    });
  }

  async function sortThought(t: Thought, snapshot: AppData, forceProjectId?: string) {
    if (!apiKey) return;
    markBusy(t.id, true);
    setError("");
    try {
      const r = await organizeThought(apiKey, t.text, snapshot.projects, snapshot.thoughts, forceProjectId);
      if (forceProjectId) r.project_id = forceProjectId;
      applyOrganize(t.id, r);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      markBusy(t.id, false);
    }
  }

  function addThought(text: string, forceProjectId?: string) {
    const t: Thought = { id: newId(), text, createdAt: now(), projectId: null };
    const next = { ...data, thoughts: [...data.thoughts, t] };
    setData(next);
    void sortThought(t, next, forceProjectId);
  }

  const current = view.name === "project" ? data.projects.find((p) => p.id === view.id) : undefined;

  return (
    <div className="app">
      <header className="top">
        <button className="brand" onClick={() => setView({ name: "inbox" })}>
          Prompt <span className="hi">God</span>
        </button>
        <nav>
          <button className={view.name === "inbox" ? "on" : ""} onClick={() => setView({ name: "inbox" })}>
            Inbox
          </button>
          <button
            className={view.name === "projects" || view.name === "project" ? "on" : ""}
            onClick={() => setView({ name: "projects" })}
          >
            Projects <span className="count">{data.projects.length}</span>
          </button>
          <button className={view.name === "settings" ? "on" : ""} onClick={() => setView({ name: "settings" })}>
            Settings
          </button>
        </nav>
      </header>

      {!apiKey && view.name !== "settings" && (
        <div className="banner">
          Add your Anthropic API key in <button className="link" onClick={() => setView({ name: "settings" })}>Settings</button> so
          Prompt God can sort your thoughts. Until then, thoughts are saved unsorted.
        </div>
      )}
      {error && (
        <div className="banner err" role="alert">
          {error} <button className="link" onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      <main>
        {view.name === "inbox" && (
          <Inbox
            data={data}
            busy={busy}
            onAdd={(text) => addThought(text)}
            onRetry={(t) => void sortThought(t, data)}
            onOpen={(id) => setView({ name: "project", id })}
            canSort={!!apiKey}
          />
        )}
        {view.name === "projects" && (
          <Projects data={data} onOpen={(id) => setView({ name: "project", id })} />
        )}
        {view.name === "project" && current && (
          <ProjectView
            key={current.id}
            project={current}
            data={data}
            setData={setData}
            busy={busy}
            apiKey={apiKey}
            onAdd={(text) => addThought(text, current.id)}
            onBack={() => setView({ name: "projects" })}
            onError={setError}
          />
        )}
        {view.name === "project" && !current && <p className="muted">That project no longer exists.</p>}
        {view.name === "settings" && (
          <Settings
            apiKey={apiKey}
            onKey={(k) => {
              setApiKey(k);
              saveApiKey(k);
            }}
            data={data}
            setData={setData}
          />
        )}
      </main>
    </div>
  );
}

function Capture({ onAdd, placeholder }: { onAdd: (text: string) => void; placeholder: string }) {
  const [text, setText] = useState("");
  const voice = useVoice((phrase) => setText((t) => (t ? `${t} ${phrase}` : phrase)));

  function submit() {
    const v = text.trim();
    if (!v) return;
    voice.stop();
    onAdd(v);
    setText("");
  }

  return (
    <div className="capture">
      <textarea
        value={voice.interim ? `${text} ${voice.interim}`.trim() : text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
        }}
        placeholder={placeholder}
        aria-label="New thought"
      />
      <div className="row">
        <button className="go" onClick={submit} disabled={!text.trim()}>
          Throw it in
        </button>
        {voice.supported ? (
          <button className={voice.listening ? "rec" : ""} onClick={voice.listening ? voice.stop : voice.start}>
            {voice.listening ? "● Stop listening" : "🎤 Talk"}
          </button>
        ) : (
          <span className="muted small">Voice needs Chrome, Edge or Safari.</span>
        )}
        <span className="muted small">Ctrl+Enter to send</span>
      </div>
      {voice.error && <p className="muted small">{voice.error}</p>}
    </div>
  );
}

function Inbox(props: {
  data: AppData;
  busy: Set<string>;
  canSort: boolean;
  onAdd: (text: string) => void;
  onRetry: (t: Thought) => void;
  onOpen: (projectId: string) => void;
}) {
  const { data, busy } = props;
  const recent = [...data.thoughts].reverse().slice(0, 30);
  const byId = useMemo(() => new Map(data.projects.map((p) => [p.id, p])), [data.projects]);

  return (
    <section>
      <h1>What's on your mind?</h1>
      <p className="muted">Dump any half-formed idea. Prompt God files it under the right project.</p>
      <Capture onAdd={props.onAdd} placeholder="e.g. what if there was an app that reminds me to water plants based on the weather..." />

      <h2>Recent thoughts</h2>
      {recent.length === 0 && <p className="muted">Nothing yet. Throw in your first thought above.</p>}
      <ul className="thoughts">
        {recent.map((t) => {
          const p = t.projectId ? byId.get(t.projectId) : undefined;
          return (
            <li key={t.id}>
              <p>{t.text}</p>
              <div className="meta">
                <span className="muted small">{timeAgo(t.createdAt)}</span>
                {busy.has(t.id) ? (
                  <span className="tag pending">Sorting…</span>
                ) : p ? (
                  <button className="tag" onClick={() => props.onOpen(p.id)}>
                    {p.name}
                  </button>
                ) : (
                  <>
                    <span className="tag none">Unsorted</span>
                    {props.canSort && (
                      <button className="small" onClick={() => props.onRetry(t)}>
                        Sort it
                      </button>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Readiness({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="ready" title={`${v}/100`}>
      <div className="bar">
        <div style={{ width: `${v}%` }} className={v >= 70 ? "full" : ""} />
      </div>
      <span className="small">{stage(v)}</span>
    </div>
  );
}

function Projects({ data, onOpen }: { data: AppData; onOpen: (id: string) => void }) {
  const sorted = [...data.projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (
    <section>
      <h1>Projects</h1>
      {sorted.length === 0 && <p className="muted">Projects appear here as you throw in thoughts.</p>}
      <div className="cards">
        {sorted.map((p) => (
          <button key={p.id} className="card" onClick={() => onOpen(p.id)}>
            <h3>{p.name}</h3>
            <Readiness value={p.readiness} />
            <p>{p.summary}</p>
            <span className="muted small">
              {data.thoughts.filter((t) => t.projectId === p.id).length} thoughts · updated {timeAgo(p.updatedAt)}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function ProjectView(props: {
  project: Project;
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  busy: Set<string>;
  apiKey: string;
  onAdd: (text: string) => void;
  onBack: () => void;
  onError: (msg: string) => void;
}) {
  const { project: p, data, setData } = props;
  const notes = data.thoughts.filter((t) => t.projectId === p.id);
  const [building, setBuilding] = useState(false);
  const [draft, setDraft] = useState(p.kickoffPrompt ?? "");
  const [copied, setCopied] = useState("");

  const update = (patch: Partial<Project>) =>
    setData((d) => ({ ...d, projects: d.projects.map((x) => (x.id === p.id ? { ...x, ...patch, updatedAt: now() } : x)) }));

  async function build() {
    setBuilding(true);
    setDraft("");
    props.onError("");
    try {
      const out = await buildKickoffPrompt(props.apiKey, p, notes, setDraft);
      update({ kickoffPrompt: out });
    } catch (e) {
      props.onError(e instanceof Error ? e.message : String(e));
    } finally {
      setBuilding(false);
    }
  }

  async function copy(what: "prompt" | "all") {
    await navigator.clipboard.writeText(what === "prompt" ? firstCodeBlock(draft) : draft);
    setCopied(what);
    setTimeout(() => setCopied(""), 1500);
  }

  function remove() {
    if (!confirm(`Delete "${p.name}"? Its thoughts go back to the inbox as unsorted.`)) return;
    setData((d) => ({
      ...d,
      projects: d.projects.filter((x) => x.id !== p.id),
      thoughts: d.thoughts.map((t) => (t.projectId === p.id ? { ...t, projectId: null } : t)),
    }));
    props.onBack();
  }

  return (
    <section>
      <button className="link" onClick={props.onBack}>
        ← All projects
      </button>
      <input
        className="title-input"
        value={p.name}
        onChange={(e) => update({ name: e.target.value })}
        aria-label="Project name"
      />
      <Readiness value={p.readiness} />

      <div className="split">
        <div>
          <h2>Summary</h2>
          <textarea
            className="summary"
            value={p.summary}
            onChange={(e) => update({ summary: e.target.value })}
            aria-label="Project summary"
          />
          {p.openQuestions.length > 0 && (
            <>
              <h2>Still open</h2>
              <ul className="questions">
                {p.openQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
              <p className="muted small">Answer these by throwing in more thoughts below.</p>
            </>
          )}

          <h2>Add to this project</h2>
          <Capture onAdd={props.onAdd} placeholder="Another thought about this idea…" />

          <h2>Thoughts ({notes.length})</h2>
          <ul className="thoughts">
            {[...notes].reverse().map((t) => (
              <li key={t.id}>
                <p>{t.text}</p>
                <div className="meta">
                  <span className="muted small">{timeAgo(t.createdAt)}</span>
                  <select
                    value={t.projectId ?? ""}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        thoughts: d.thoughts.map((x) => (x.id === t.id ? { ...x, projectId: e.target.value || null } : x)),
                      }))
                    }
                    aria-label="Move thought"
                  >
                    {data.projects.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.id === p.id ? "This project" : `Move to: ${x.name}`}
                      </option>
                    ))}
                    <option value="">Unsort</option>
                  </select>
                  <button
                    className="small"
                    onClick={() => setData((d) => ({ ...d, thoughts: d.thoughts.filter((x) => x.id !== t.id) }))}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button className="small danger" onClick={remove}>
            Delete project
          </button>
        </div>

        <div className="kickoff">
          <h2>Kickoff prompt</h2>
          <p className="muted small">
            Turns this project's notes into a senior-dev prompt to paste into a fresh Claude Code session, with the words
            to learn.
            {p.readiness < 70 && " The idea is still forming, so expect lots of [PLACEHOLDERS]."}
          </p>
          <div className="row">
            <button className="go" onClick={build} disabled={building || !props.apiKey || notes.length === 0}>
              {building ? "Writing…" : draft ? "Rebuild prompt" : "Build kickoff prompt"}
            </button>
            {draft && !building && (
              <>
                <button onClick={() => copy("prompt")}>{copied === "prompt" ? "Copied" : "Copy prompt only"}</button>
                <button onClick={() => copy("all")}>{copied === "all" ? "Copied" : "Copy all"}</button>
              </>
            )}
          </div>
          {draft && <div className="md" dangerouslySetInnerHTML={{ __html: marked.parse(draft, { async: false }) }} />}
        </div>
      </div>
    </section>
  );
}

function Settings(props: {
  apiKey: string;
  onKey: (k: string) => void;
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
}) {
  const [key, setKey] = useState(props.apiKey);
  const [saved, setSaved] = useState(false);

  function exportJson() {
    const blob = new Blob([JSON.stringify(props.data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `prompt-god-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importJson(file: File) {
    file.text().then((txt) => {
      try {
        const parsed = JSON.parse(txt) as AppData;
        if (!Array.isArray(parsed.thoughts) || !Array.isArray(parsed.projects)) throw new Error();
        if (confirm("Replace everything in Prompt God with this backup?")) props.setData(parsed);
      } catch {
        alert("That file isn't a Prompt God backup.");
      }
    });
  }

  return (
    <section className="settings">
      <h1>Settings</h1>
      <h2>Anthropic API key</h2>
      <p className="muted small">
        Get one at console.anthropic.com → API keys. It's stored only in this browser and sent only to Anthropic.
      </p>
      <div className="row">
        <input
          type="password"
          value={key}
          onChange={(e) => {
            setKey(e.target.value);
            setSaved(false);
          }}
          placeholder="sk-ant-…"
          aria-label="API key"
          autoComplete="off"
        />
        <button
          className="go"
          onClick={() => {
            props.onKey(key.trim());
            setSaved(true);
          }}
        >
          Save key
        </button>
        {saved && <span className="small">Saved</span>}
      </div>

      <h2>Your data</h2>
      <p className="muted small">
        {props.data.thoughts.length} thoughts and {props.data.projects.length} projects, saved in this browser. Export a
        backup now and then.
      </p>
      <div className="row">
        <button onClick={exportJson}>Export backup</button>
        <label className="button">
          Import backup
          <input
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])}
          />
        </label>
        <button
          className="danger"
          onClick={() => confirm("Delete all thoughts and projects? This can't be undone.") && props.setData(emptyData())}
        >
          Clear everything
        </button>
      </div>
    </section>
  );
}
