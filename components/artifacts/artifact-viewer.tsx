"use client";

import React, { useEffect, useRef, useState } from "react";
import { transform } from "@babel/standalone";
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

        // Transform JSX to JavaScript using Babel
        const transformedCode = transform(code, {
          presets: ["react"],
          plugins: [],
        }).code;

        if (!transformedCode) {
          throw new Error("Failed to transform code");
        }

        // Create a module-like environment
        const moduleExports: any = {};
        const module = { exports: moduleExports };
        
        // Wrap the code to handle exports
        const wrappedCode = `
          ${transformedCode}
          
          // Return the default export or named component
          if (typeof exports !== 'undefined' && exports.default) {
            return exports.default;
          }
          if (typeof module !== 'undefined' && module.exports && module.exports.default) {
            return module.exports.default;
          }
          // Try to find common component names
          if (typeof CompleteGraphAnalysis !== 'undefined') {
            return CompleteGraphAnalysis;
          }
          // Last resort: return the last evaluated expression if it's a function
          return null;
        `;

        // Create execution context with all necessary imports
        const executeInContext = new Function(
          "React",
          "ReactDOM",
          "Recharts",
          "module",
          "exports",
          wrappedCode
        );

        // Execute and get component
        const Component = executeInContext(React, ReactDOM, Recharts, module, moduleExports);

        // If no component found, try to evaluate the code directly and look for components
        let FinalComponent = Component;
        if (!FinalComponent || typeof FinalComponent !== "function") {
          // Try direct evaluation
          try {
            const directEval = new Function(
              "React",
              "Recharts",
              `
                ${transformedCode}
                // Return any exported component
                return typeof CompleteGraphAnalysis !== 'undefined' ? CompleteGraphAnalysis : 
                       (typeof exports !== 'undefined' && exports.default ? exports.default : null);
              `
            );
            FinalComponent = directEval(React, Recharts);
          } catch (e) {
            console.warn("Direct evaluation failed:", e);
          }
        }

        if (!FinalComponent || typeof FinalComponent !== "function") {
          throw new Error("No valid React component found in code. Make sure your component is exported or defined. Component must be a function or class.");
        }

        // Render the component
        const root = ReactDOM.createRoot(containerRef.current!);
        root.render(React.createElement(FinalComponent));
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

