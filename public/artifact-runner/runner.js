(function () {
  const rootContainer = document.getElementById("root");
  rootContainer.style.position = "relative";

  const statusNode = document.createElement("div");
  statusNode.style.position = "absolute";
  statusNode.style.top = "16px";
  statusNode.style.left = "50%";
  statusNode.style.transform = "translateX(-50%)";
  statusNode.style.padding = "10px 18px";
  statusNode.style.borderRadius = "9999px";
  statusNode.style.background = "#fef3c7";
  statusNode.style.color = "#92400e";
  statusNode.style.fontFamily =
    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  statusNode.style.fontWeight = "600";
  statusNode.style.fontSize = "14px";
  statusNode.style.boxShadow = "0 10px 25px rgba(0,0,0,0.08)";
  statusNode.style.display = "none";

  const spinner = document.createElement("div");
  spinner.style.width = "16px";
  spinner.style.height = "16px";
  spinner.style.border = "2px solid rgba(0,0,0,0.15)";
  spinner.style.borderTopColor = "#92400e";
  spinner.style.borderRadius = "9999px";
  spinner.style.marginRight = "8px";
  spinner.style.animation = "spin 0.8s linear infinite";

  const label = document.createElement("span");
  label.textContent = "Rendering artifact…";
  spinner.style.display = "inline-block";
  label.style.display = "inline-block";
  statusNode.appendChild(spinner);
  statusNode.appendChild(label);

  const styleTag = document.createElement("style");
  styleTag.textContent = `
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleTag);

  rootContainer.appendChild(statusNode);

  let root = null;

  function renderError(message) {
    if (root && window.ReactDOM && typeof window.ReactDOM.createRoot === "function") {
      try {
        root.unmount();
      } catch (error) {
        console.error("Failed to unmount artifact root:", error);
      }
      root = null;
    }
    rootContainer.innerHTML = '<pre class="artifact-error"></pre>';
    rootContainer.querySelector("pre").textContent = message;
  }

  function showStatus() {
    statusNode.style.display = "inline-flex";
    statusNode.style.alignItems = "center";
  }

  function hideStatus() {
    statusNode.style.display = "none";
  }

  function ensureDependencies() {
    if (!window.React) throw new Error("React failed to load inside artifact runner.");
    if (!window.ReactDOM) throw new Error("ReactDOM failed to load inside artifact runner.");
    if (!window.Recharts) throw new Error("Recharts failed to load inside artifact runner.");
    if (!window.Babel) throw new Error("Babel failed to load inside artifact runner.");
  }

  function createRequire() {
    const moduleMap = {
      react: window.React,
      "react/jsx-runtime": window.React,
      "react/jsx-dev-runtime": window.React,
      "react-dom": window.ReactDOM,
      recharts: window.Recharts,
    };

    return function requireShim(name) {
      if (!(name in moduleMap)) {
        throw new Error(`Artifact tried to import unsupported module "${name}".`);
      }
      return moduleMap[name];
    };
  }

  window.addEventListener("message", (event) => {
    const payload = event.data || {};
    if (typeof payload.code !== "string") return;

    try {
      ensureDependencies();
      showStatus();

      const transformed = window.Babel.transform(payload.code, {
        filename: "artifact.tsx",
        presets: ["typescript", "react"],
        plugins: ["transform-modules-commonjs"],
      }).code;

      const module = { exports: {} };
      const exports = module.exports;
      const require = createRequire();
      const executor = new Function(
        "require",
        "module",
        "exports",
        transformed + ";return module.exports;",
      );

      const executed = executor(require, module, exports);
      const componentCandidate = executed?.default ?? module.exports?.default ?? executed;

      if (typeof componentCandidate !== "function") {
        throw new Error("Artifact must export a React component (export default).");
      }

      if (!root) {
        root = window.ReactDOM.createRoot(rootContainer);
      }
      root.render(window.React.createElement(componentCandidate));

      hideStatus();
      window.parent.postMessage(
        { renderId: payload.renderId, status: "ok" },
        "*",
      );
    } catch (error) {
      const message = error && error.message ? error.message : "Failed to render artifact.";
      console.error("Artifact runner error:", error);
      renderError(message);
      hideStatus();
      window.parent.postMessage(
        { renderId: payload.renderId, status: "error", message },
        "*",
      );
    }
  });
})();


