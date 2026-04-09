import { useMemo, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

const initialForm = {
  projectName: "",
  description: "",
  features: "",
  installation: "",
  usage: "",
  techStack: "",
  author: "",
};

const requiredLabels = {
  projectName: "Project Name",
  description: "Description",
  features: "Features",
  installation: "Installation",
  usage: "Usage",
  techStack: "Tech Stack",
  author: "Author",
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [markdown, setMarkdown] = useState(
    "# README Preview\n\nFill the form and click Generate README.",
  );
  const [error, setError] = useState("");
  const [copyLabel, setCopyLabel] = useState("Copy");

  const featureCount = useMemo(
    () => countLines(form.features),
    [form.features],
  );
  const techCount = useMemo(() => countLines(form.techStack), [form.techStack]);
  const markdownLines = useMemo(() => markdown.split("\n").length, [markdown]);

  const previewHtml = useMemo(() => {
    const raw = marked.parse(markdown, { breaks: true });
    return DOMPurify.sanitize(raw);
  }, [markdown]);

  const onFieldChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const generateReadme = (event) => {
    event.preventDefault();

    const missing = getMissingField(form);
    if (missing) {
      setError(`Please fill in ${requiredLabels[missing]}.`);
      return;
    }

    setError("");
    const built = buildReadme(form);
    setMarkdown(formatMarkdown(built));
  };

  const formatCurrentMarkdown = () => {
    if (!markdown.trim()) {
      setError("Nothing to format yet. Generate a README first.");
      return;
    }

    setError("");
    setMarkdown((prev) => formatMarkdown(prev));
  };

  const copyMarkdown = async () => {
    if (!markdown.trim()) {
      setError("Nothing to copy yet.");
      return;
    }

    try {
      await navigator.clipboard.writeText(markdown);
      setError("");
      setCopyLabel("Copied");
      window.setTimeout(() => setCopyLabel("Copy"), 1200);
    } catch {
      setError("Clipboard access failed. Please copy manually.");
    }
  };

  const downloadMarkdown = () => {
    if (!markdown.trim()) {
      setError("Nothing to download yet.");
      return;
    }

    setError("");
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "README.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetAll = () => {
    setForm(initialForm);
    setMarkdown("# README Preview\n\nFill the form and click Generate README.");
    setError("");
  };

  return (
    <div className="page-shell">
      <main className="app-shell">
        <section className="card left-pane fade-in-up">
          <div className="panel-top-row">
            <span className="chip chip-brand">SaaS Tool</span>
            <span className="chip">React + Markdown</span>
          </div>
          <h1>README Generator & Formatter</h1>
          <p className="subtitle">
            Build polished README files with live preview and clean formatting.
          </p>

          <h2 className="panel-heading">Project Details</h2>
          <form className="readme-form" onSubmit={generateReadme}>
            <Field label="Project Name">
              <input
                value={form.projectName}
                onChange={(e) => onFieldChange("projectName", e.target.value)}
                placeholder="TaskFlow"
              />
            </Field>

            <Field label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => onFieldChange("description", e.target.value)}
              />
            </Field>

            <Field label="Features (one per line)">
              <textarea
                rows={5}
                value={form.features}
                onChange={(e) => onFieldChange("features", e.target.value)}
              />
            </Field>
            <p className="field-note">Detected features: {featureCount}</p>

            <Field label="Installation">
              <textarea
                rows={3}
                value={form.installation}
                onChange={(e) => onFieldChange("installation", e.target.value)}
              />
            </Field>

            <Field label="Usage">
              <textarea
                rows={3}
                value={form.usage}
                onChange={(e) => onFieldChange("usage", e.target.value)}
              />
            </Field>

            <Field label="Tech Stack (one per line)">
              <textarea
                rows={3}
                value={form.techStack}
                onChange={(e) => onFieldChange("techStack", e.target.value)}
              />
            </Field>
            <p className="field-note">Detected technologies: {techCount}</p>

            <Field label="Author">
              <input
                value={form.author}
                onChange={(e) => onFieldChange("author", e.target.value)}
              />
            </Field>

            <div className="btn-row">
              <button className="primary-btn" type="submit">
                <span className="btn-icon" aria-hidden="true">
                  G
                </span>
                Generate README
              </button>
              <button className="ghost-btn" type="button" onClick={resetAll}>
                <span className="btn-icon" aria-hidden="true">
                  R
                </span>
                Reset
              </button>
            </div>

            {error ? <p className="error-text">{error}</p> : null}
          </form>
        </section>

        <section className="card right-pane fade-in-up-delayed">
          <div className="toolbar">
            <div>
              <h2>Markdown Output</h2>
              <p className="toolbar-meta">{markdownLines} lines ready</p>
            </div>
            <div className="toolbar-actions">
              <button
                className="accent-btn"
                type="button"
                onClick={formatCurrentMarkdown}
              >
                <span className="btn-icon" aria-hidden="true">
                  F
                </span>
                Format
              </button>
              <button
                className="accent-btn"
                type="button"
                onClick={copyMarkdown}
              >
                <span className="btn-icon" aria-hidden="true">
                  C
                </span>
                {copyLabel}
              </button>
              <button
                className="accent-btn"
                type="button"
                onClick={downloadMarkdown}
              >
                <span className="btn-icon" aria-hidden="true">
                  D
                </span>
                Download README.md
              </button>
            </div>
          </div>

          <div className="markdown-card">
            <textarea
              className="markdown-box"
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              spellCheck={false}
            />
          </div>

          <h2 className="preview-heading">Live Preview</h2>
          <article
            className="preview"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </section>
      </main>
    </div>
  );
}

function countLines(value) {
  if (!value.trim()) {
    return 0;
  }

  return value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0).length;
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function getMissingField(values) {
  const keys = Object.keys(requiredLabels);
  for (const key of keys) {
    if (!values[key].trim()) {
      return key;
    }
  }

  return "";
}

function buildReadme(values) {
  const featureLines = toBullets(values.features);
  const techLines = toBullets(values.techStack);

  return `# ${values.projectName.trim()}

## Description
${values.description.trim()}

## Features
${featureLines}

## Installation
${values.installation.trim()}

## Usage
${values.usage.trim()}

## Tech Stack
${techLines}

## Author
${values.author.trim()}`;
}

function toBullets(multilineValue) {
  return multilineValue
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => `- ${line}`)
    .join("\n");
}

function formatMarkdown(input) {
  const sections = input
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd());

  const compacted = [];
  let lastWasEmpty = false;

  for (const line of sections) {
    const cleanLine = line.replace(/^\*\s+/, "- ");
    const isEmpty = cleanLine.trim() === "";

    if (isEmpty && lastWasEmpty) {
      continue;
    }

    if (
      /^##\s/.test(cleanLine) &&
      compacted.length > 0 &&
      compacted[compacted.length - 1] !== ""
    ) {
      compacted.push("");
    }

    compacted.push(cleanLine);
    lastWasEmpty = isEmpty;
  }

  return compacted.join("\n").trim() + "\n";
}

export default App;
