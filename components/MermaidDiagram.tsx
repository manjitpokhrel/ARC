"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

interface MermaidDiagramProps {
  code: string;
}

export default function MermaidDiagram({ code }: MermaidDiagramProps) {
  const [isClient, setIsClient] = useState(false);
  const diagramRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || !code || !diagramRef.current) return;

    const renderDiagram = async () => {
      try {
        setError(null);
        
        // Initialize mermaid if not already initialized
        mermaid.initialize({
          startOnLoad: false,
          theme: "default",
          securityLevel: "loose",
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
          },
        });

        // Clear previous content
        diagramRef.current!.innerHTML = "";

        // Generate unique ID for this diagram
        const id = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Render the diagram
        const { svg } = await mermaid.render(id, code);
        diagramRef.current!.innerHTML = svg;
      } catch (err) {
        console.error("Mermaid rendering error:", err);
        setError(err instanceof Error ? err.message : "Failed to render diagram");
      }
    };

    renderDiagram();
  }, [code, isClient]);

  if (!isClient) {
    return (
      <div className="flex items-center justify-center min-h-[200px] bg-slate-50 rounded-lg border border-slate-200">
        <p className="text-slate-500">Loading diagram...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 text-sm">Error rendering diagram: {error}</p>
        <pre className="mt-2 text-xs text-red-500 overflow-auto">
          {code}
        </pre>
      </div>
    );
  }

  return (
    <div className="w-full overflow-auto bg-slate-50 rounded-lg border border-slate-200 p-4">
      <div ref={diagramRef} className="flex justify-center items-center min-h-[200px]"></div>
    </div>
  );
}
