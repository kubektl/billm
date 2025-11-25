"use client";

import React from "react";
import { ArtifactIframeRunner } from "./artifact-iframe-runner";
import { cn } from "@/lib/utils";

interface ArtifactViewerProps {
  code: string;
  className?: string;
}

export const ArtifactViewer: React.FC<ArtifactViewerProps> = ({ code, className }) => {
  if (/import\s+.+from\s+['"]\./.test(code)) {
    return (
      <div
        className={cn(
          "rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-900",
          className,
        )}
      >
        Relative imports are not supported inside artifacts. Please inline your component or reference
        supported libraries such as React and Recharts.
      </div>
    );
  }

  return (
    <div className={cn("h-full min-h-[200px] w-full", className)}>
      <ArtifactIframeRunner code={code} />
    </div>
  );
};

