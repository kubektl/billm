import type { NextRequest } from "next/server";

const RUNNER_HTML = String.raw`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self' 'unsafe-eval' https://unpkg.com; style-src 'self' 'unsafe-inline'; connect-src 'self';"
    />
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
    <script src="https://unpkg.com/recharts@3.5.0/umd/Recharts.min.js"></script>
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

export function GET(_request: NextRequest) {
  return new Response(RUNNER_HTML, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}


