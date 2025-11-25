"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const IFRAME_TEMPLATE = String.raw`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #fff;
        color: #0f172a;
      }
      #root {
        min-height: 100vh;
        width: 100%;
      }
      .artifact-error {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
        background: #fee2e2;
        color: #b91c1c;
        margin: 0;
        padding: 16px;
        white-space: pre-wrap;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/recharts/umd/Recharts.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <script>
      (function () {
        const rootContainer = document.getElementById("root");
        let root = null;

        function renderError(message) {
          if (root) {
            root.unmount();
            root = null;
          }
          rootContainer.innerHTML = '<pre class="artifact-error"></pre>';
          rootContainer.querySelector("pre").textContent = message;
        }

        window.addEventListener("message", (event) => {
          const payload = event.data || {};
          if (typeof payload.code !== "string") return;

          try {
            const transformed = Babel.transform(payload.code, {
              filename: "artifact.tsx",
              presets: ["typescript", "react"],
              plugins: ["transform-modules-commonjs"],
            }).code;

            const module = { exports: {} };
            const exports = module.exports;
            const executor = new Function(
              "React",
              "Recharts",
              "module",
              "exports",
              transformed + ";return module.exports;"
            );
            const executed = executor(window.React, window.Recharts, module, exports);
            const componentCandidate =
              executed?.default ?? module.exports?.default ?? executed;

            if (typeof componentCandidate !== "function") {
              throw new Error("Artifact must export a React component (export default).");
            }

            if (!root) {
              root = window.ReactDOM.createRoot(rootContainer);
            }
            root.render(window.React.createElement(componentCandidate));
            parent.postMessage(
              { renderId: payload.renderId, status: "ok" },
              "*"
            );
          } catch (error) {
            const message = error && error.message ? error.message : "Failed to render artifact.";
            renderError(message);
            parent.postMessage(
              { renderId: payload.renderId, status: "error", message },
              "*"
            );
          }
        });
      })();
    </script>
  </body>
</html>`;

interface ArtifactIframeRunnerProps {
  code: string;
  className?: string;
}

export const ArtifactIframeRunner: React.FC<ArtifactIframeRunnerProps> = ({
  code,
  className,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeReady, setIframeReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const renderId = useMemo(() => crypto.randomUUID(), [code]);

  useEffect(() => {
    if (!iframeReady) return;
    const target = iframeRef.current?.contentWindow;
    if (!target) return;
    target.postMessage({ code, renderId }, "*");
  }, [code, iframeReady, renderId]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data || {};
      if (data.renderId !== renderId) return;
      if (data.status === "error") {
        setErrorMessage(data.message || "Failed to render artifact.");
      } else {
        setErrorMessage(null);
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [renderId]);

  return (
    <div className={cn("relative h-full w-full", className)}>
      <iframe
        ref={iframeRef}
        title="Artifact preview"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        srcDoc={IFRAME_TEMPLATE}
        className="h-full w-full border-0"
        onLoad={() => setIframeReady(true)}
      />
      {errorMessage && (
        <div className="absolute inset-0 pointer-events-none flex items-start justify-start p-4">
          <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600 shadow-sm">
            {errorMessage}
          </div>
        </div>
      )}
    </div>
  );
};


