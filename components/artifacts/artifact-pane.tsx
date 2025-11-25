"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Eye, Code2, List, Copy, Share2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArtifactViewer } from "./artifact-viewer";
import { ArtifactCodeView } from "./artifact-code-view";
import { ResizeHandle } from "./resize-handle";
import { Button } from "@/components/ui/button";
import type { Artifact, ArtifactViewMode } from "@/lib/types/artifact";

interface ArtifactPaneProps {
  artifact: Artifact | null;
  isOpen: boolean;
  onClose: () => void;
  onResize?: (width: number) => void;
  paneWidth?: number;
  className?: string;
}

export const ArtifactPane: React.FC<ArtifactPaneProps> = ({
  artifact,
  isOpen,
  onClose,
  onResize,
  paneWidth = 600,
  className,
}) => {
  const [viewMode, setViewMode] = useState<ArtifactViewMode>("rendered");
  const [showArtifactList, setShowArtifactList] = useState(false);

  if (!artifact) return null;

  const handleCopy = () => {
    if (artifact.code) {
      navigator.clipboard.writeText(artifact.code);
    }
  };

  const showRendered = viewMode === "rendered" || viewMode === "both";
  const showCode = viewMode === "code" || viewMode === "both";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 dark:bg-black/40 z-40 lg:hidden"
          />
          
          {/* Pane */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            style={{ width: `${paneWidth}px` }}
            className={cn(
              "fixed right-0 top-0 bottom-0 bg-background border-l border-border z-50",
              "flex flex-col shadow-2xl",
              className
            )}
          >
            {/* Resize Handle */}
            {onResize && (
              <ResizeHandle
                onResize={onResize}
                minWidth={300}
                maxWidth={1200}
              />
            )}

            {/* Header with S feature buttons */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-muted/30">
              <div className="flex items-center gap-2">
                {/* S Feature: Index/List button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowArtifactList(!showArtifactList)}
                  className="h-8 w-8"
                  title="Switch between artifacts"
                >
                  <List className="h-4 w-4" />
                </Button>

                {/* S Feature: Eye button (rendered view) */}
                <Button
                  variant={showRendered ? "default" : "ghost"}
                  size="icon"
                  onClick={() => {
                    if (viewMode === "rendered") {
                      setViewMode("code");
                    } else if (viewMode === "code") {
                      setViewMode("both");
                    } else {
                      setViewMode("rendered");
                    }
                  }}
                  className="h-8 w-8"
                  title="Toggle rendered view"
                >
                  <Eye className="h-4 w-4" />
                </Button>

                {/* S Feature: Code button */}
                <Button
                  variant={showCode ? "default" : "ghost"}
                  size="icon"
                  onClick={() => {
                    if (viewMode === "code") {
                      setViewMode("rendered");
                    } else if (viewMode === "rendered") {
                      setViewMode("both");
                    } else {
                      setViewMode("code");
                    }
                  }}
                  className="h-8 w-8"
                  title="Toggle code view"
                >
                  <Code2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8"
                >
                  <Copy className="h-3.5 w-3.5 mr-1.5" />
                  Copy
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8"
                >
                  <Share2 className="h-3.5 w-3.5 mr-1.5" />
                  Publish
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Artifact List (Y feature - when list button is clicked) */}
            <AnimatePresence>
              {showArtifactList && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-b border-border bg-muted/50 overflow-hidden"
                >
                  <div className="p-2 space-y-1">
                    {/* Placeholder for artifact list - will be populated from context */}
                    <div className="px-3 py-2 rounded-md bg-background border border-border text-sm">
                      {artifact.title}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col">
              {/* Title */}
              <div className="px-6 py-4 border-b border-border">
                <h2 className="text-2xl font-bold text-foreground">{artifact.title}</h2>
                {artifact.description && (
                  <p className="text-sm text-muted-foreground mt-1">{artifact.description}</p>
                )}
              </div>
              {artifact.status === "streaming" && (
                <div className="px-6 py-2 border-b border-border bg-amber-50 text-amber-700 flex items-center gap-2 text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Assistant is still streaming this artifact...</span>
                </div>
              )}

              {/* Rendered View */}
              {showRendered && (
                <div className="flex-1 overflow-y-auto p-6">
                  <ArtifactViewer code={artifact.code} />
                </div>
              )}

              {/* Code View */}
              {showCode && (
                <div className={cn(
                  "overflow-y-auto",
                  viewMode === "both" ? "h-1/2 border-t border-border" : "flex-1"
                )}>
                  <ArtifactCodeView code={artifact.code} />
                </div>
              )}

              {/* Split view divider */}
              {viewMode === "both" && (
                <div className="h-1 bg-border" />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

