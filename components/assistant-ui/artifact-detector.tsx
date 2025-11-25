"use client";

import React, { useEffect, useMemo } from "react";
import { useMessage } from "@assistant-ui/react";
import { useArtifacts } from "@/lib/contexts/artifact-context";
import { ArtifactTrigger } from "@/components/artifacts/artifact-trigger";
import { parseArtifactsFromMessage } from "@/lib/utils/artifact-parser";

export const ArtifactDetector: React.FC = () => {
  const {
    registerArtifactsForMessage,
    openArtifact,
    currentArtifact,
    isPaneOpen,
    getArtifactsByMessageId,
  } = useArtifacts();
  const message = useMessage();

  const textContent = useMemo(() => {
    if (!message || message.role !== "assistant") return "";
    if (!message.content) return "";

    return message.content
      .map((part: any) => {
        if (part.type === "text" && typeof part.text === "string") {
          return part.text;
        }
        return "";
      })
      .join("\n");
  }, [message]);

  useEffect(() => {
    if (!message || message.role !== "assistant") return;
    if (message.status?.type !== "complete") return;
    if (!message.id) return;
    if (!textContent.trim()) return;

    const artifacts = parseArtifactsFromMessage(textContent, message.id);
    registerArtifactsForMessage(message.id, artifacts);
  }, [
    message?.id,
    message?.role,
    message?.status?.type,
    textContent,
    registerArtifactsForMessage,
  ]);

  const artifacts = message?.id ? getArtifactsByMessageId(message.id) : [];

  if (artifacts.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {artifacts.map((artifact) => (
        <ArtifactTrigger
          key={artifact.id}
          artifact={artifact}
          onClick={() => openArtifact(artifact.id)}
          isOpen={isPaneOpen && currentArtifact?.id === artifact.id}
        />
      ))}
    </div>
  );
};

