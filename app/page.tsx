"use client";

import { useState } from "react";
import { Loader2, Sparkles, Moon, Sun } from "lucide-react";
import MermaidDiagram from "@/components/MermaidDiagram";

interface TechStackItem {
  name: string;
  category: string;
  reason: string;
}

interface ArchitectureResponse {
  summary: string;
  mermaid_code: string;
  tech_stack: TechStackItem[];
  mvp_roadmap: string[];
  risks: string;
}

export default function Home() {
  const [projectIdea, setProjectIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [architecture, setArchitecture] = useState<ArchitectureResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  const handleGenerate = async () => {
    if (!projectIdea.trim()) {
      setError("Please enter a project idea");
      return;
    }

    setLoading(true);
    setError(null);
    setArchitecture(null);

    try {
      const response = await fetch("/api/architect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ projectIdea }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate architecture");
      }

      const data = await response.json();
      setArchitecture(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen ${
        isDark ? "bg-black text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 py-7 md:px-6 md:py-10">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Arc
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border text-sm transition-colors ${
              isDark
                ? "border-white/25 bg-black text-white hover:bg-white hover:text-black"
                : "border-slate-300 bg-white text-slate-800 hover:bg-slate-900 hover:text-white"
            }`}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </header>

        <main className="flex flex-1 flex-col gap-7 pb-4">
          {/* Project Brief / Input Section */}
          <section
            className={`rounded-lg border p-4 md:p-5 ${
              isDark ? "border-white/15 bg-zinc-950" : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  className={`text-sm font-semibold tracking-[0.14em] uppercase ${
                    isDark ? "text-white" : "text-slate-700"
                  }`}
                >
                  Project Brief
                </h2>
              </div>
            </div>

            <div className="relative mt-3">
              <textarea
                id="project-idea"
                value={projectIdea}
                onChange={(e) => setProjectIdea(e.target.value)}
                placeholder="Describe the product, users, and main capabilities you want to build."
                className={`h-36 w-full resize-none rounded-md border px-3.5 py-3 text-base outline-none transition-colors md:h-40 ${
                  isDark
                    ? "border-white/15 bg-black text-white placeholder:text-neutral-500 focus:border-white"
                    : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-indigo-600"
                }`}
                disabled={loading}
              />
              <div
                className={`mt-1.5 flex justify-between text-[11px] font-mono ${
                  isDark ? "text-neutral-500" : "text-slate-500"
                }`}
              >
                <span>Scope · Components · Integrations</span>
                <span>{projectIdea.length.toString().padStart(3, "0")} chars</span>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p
                className={`text-xs ${
                  isDark ? "text-neutral-500" : "text-slate-500"
                }`}
              >
                The report will be generated from this brief.
              </p>
              <button
                onClick={handleGenerate}
                disabled={loading || !projectIdea.trim()}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3 text-base font-semibold shadow-sm transition-colors sm:w-auto ${
                  loading || !projectIdea.trim()
                    ? "cursor-not-allowed border border-slate-400 bg-slate-300 text-slate-600"
                    : "border border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-500"
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="font-mono text-sm uppercase tracking-[0.18em]">
                      Architecting…
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    <span className="font-mono text-sm uppercase tracking-[0.18em]">
                      Generate Plan
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div
                className={`mt-3 rounded-md border px-3.5 py-2.5 text-base ${
                  isDark
                    ? "border-white/25 bg-black text-white"
                    : "border-amber-300 bg-amber-50 text-amber-900"
                }`}
              >
                <span className="font-semibold">Generation issue:</span> {error}
              </div>
            )}
          </section>

          {/* Results Section - only show once a report exists */}
          {architecture && (
            <section
              className={`rounded-lg border p-4 md:p-5 ${
                isDark ? "border-white/15 bg-zinc-950" : "border-slate-200 bg-white"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2
                  className={`text-sm font-semibold tracking-[0.14em] uppercase ${
                    isDark ? "text-white" : "text-slate-700"
                  }`}
                >
                  Architectural Report
                </h2>
                <span
                  className={`text-sm ${
                    isDark ? "text-neutral-400" : "text-slate-500"
                  }`}
                >
                  Generated from latest brief
                </span>
              </div>

              <div className="space-y-4">
                {/* Summary */}
                <div
                  className={`rounded-md border p-3.5 ${
                    isDark
                      ? "border-white/15 bg-black"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <h3 className="mb-2 text-base font-semibold">Summary</h3>
                  <p className="text-base leading-relaxed">
                    {architecture.summary}
                  </p>
                </div>

                {/* Blueprint / Mermaid Diagram */}
                <div
                  className={`rounded-md border p-3.5 ${
                    isDark
                      ? "border-white/15 bg-black"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <h3 className="mb-2 text-base font-semibold">Blueprint</h3>
                  <div
                    className={`rounded border p-3.5 ${
                      isDark
                        ? "border-white/20 bg-black"
                        : "border-slate-200 bg-slate-100"
                    }`}
                  >
                    <MermaidDiagram code={architecture.mermaid_code} />
                  </div>
                </div>

                {/* Tech Stack */}
                <div
                  className={`rounded-md border p-3.5 ${
                    isDark
                      ? "border-white/15 bg-black"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <h3 className="mb-2 text-base font-semibold">Tech Stack</h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {architecture.tech_stack.map((tech, index) => (
                      <div
                        key={index}
                        className={`rounded border p-3.5 text-base ${
                          isDark
                            ? "border-white/20 bg-black"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="font-semibold">{tech.name}</span>
                          <span className="text-xs text-slate-500">
                            {tech.category}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">
                          {tech.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MVP Roadmap */}
                <div
                  className={`rounded-md border p-3.5 ${
                    isDark
                      ? "border-white/15 bg-black"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <h3 className="mb-2 text-base font-semibold">MVP Roadmap</h3>
                  <ol className="space-y-2.5 text-base">
                    {architecture.mvp_roadmap.map((step, index) => (
                      <li key={index} className="flex gap-2">
                        <span
                          className={`mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                            isDark
                              ? "bg-white text-black"
                              : "bg-slate-200 text-slate-800"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <p>{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Risks */}
                <div
                  className={`rounded-md border p-3.5 text-base ${
                    isDark
                      ? "border-amber-900 bg-amber-950 text-amber-100"
                      : "border-amber-300 bg-amber-50 text-amber-900"
                  }`}
                >
                  <h3 className="mb-1.5 text-base font-semibold">Risks</h3>
                  <p className="text-base leading-relaxed">
                    {architecture.risks}
                  </p>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
