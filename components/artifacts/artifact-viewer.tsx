"use client";

import React, { useEffect, useRef, useState } from "react";
import * as Babel from "@babel/standalone";
import * as ReactDOM from "react-dom/client";
import * as Recharts from "recharts";
import { cn } from "@/lib/utils";

interface ArtifactViewerProps {
  code: string;
  className?: string;
}

export const ArtifactViewer: React.FC<ArtifactViewerProps> = ({ code, className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<ReactDOM.Root | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current || !code) return;

    setIsLoading(true);
    setError(null);

    const renderComponent = async () => {
      try {
        // Clean up previous render
        if (rootRef.current) {
          rootRef.current.unmount();
          rootRef.current = null;
        }

        // Clear container
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }

        if (/import\s+.+from\s+['"]\./.test(code)) {
          throw new Error("Relative imports are not supported inside artifacts. Please inline the code or reference supported libraries only.");
        }

        const transformedCode = Babel.transform(code, {
          filename: "artifact.tsx",
          presets: [
            ["typescript", { isTSX: true, allExtensions: true }],
            ["react", { runtime: "automatic" }],
          ],
          plugins: ["transform-modules-commonjs"],
        }).code;

        if (!transformedCode) {
          throw new Error("Failed to transform code");
        }

        const sandboxRequire = (moduleName: string) => {
          if (moduleName === "react") return React;
          if (moduleName === "recharts") return Recharts;
          throw new Error(`Unsupported import "${moduleName}". Only React and Recharts are bundled.`);
        };

        const module = { exports: {} as any };
        const runner = new Function(
          "require",
          "module",
          "exports",
          `
            ${transformedCode}
            return module.exports;
          `,
        );

        const executed = runner(sandboxRequire, module, module.exports);
        const Candidate = executed?.default ?? executed;

        if (!Candidate || typeof Candidate !== "function") {
          throw new Error("No valid React component exported. Make sure to export a component (e.g., export default MyChart).");
        }

        // Render the component
        const root = ReactDOM.createRoot(containerRef.current!);
        root.render(React.createElement(Candidate));
        rootRef.current = root;
        setIsLoading(false);
      } catch (err) {
        console.error("Error rendering artifact:", err);
        setError(err instanceof Error ? err.message : "Failed to render artifact");
        setIsLoading(false);
      }
    };

    renderComponent();

    // Cleanup on unmount
    return () => {
      if (rootRef.current) {
        rootRef.current.unmount();
        rootRef.current = null;
      }
    };
  }, [code]);

  if (error) {
    return (
      <div className={cn("p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800", className)}>
        <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Error rendering artifact:</p>
        <pre className="text-sm text-red-700 dark:text-red-300 whitespace-pre-wrap">{error}</pre>
        <details className="mt-2">
          <summary className="text-xs text-red-600 dark:text-red-400 cursor-pointer">Show code</summary>
          <pre className="text-xs mt-2 p-2 bg-red-100 dark:bg-red-900/40 rounded overflow-x-auto">{code}</pre>
        </details>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={cn("p-8 flex items-center justify-center", className)}>
        <div className="animate-pulse text-muted-foreground">Rendering artifact...</div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn("artifact-container w-full", className)}
      style={{ minHeight: "200px" }}
    />
  );
};

