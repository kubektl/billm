"use client";

import React, { useEffect, useRef } from "react";
import { MessagePrimitive } from "@assistant-ui/react";
import { useArtifacts } from "@/lib/contexts/artifact-context";
import { ArtifactTrigger } from "@/components/artifacts/artifact-trigger";
import { parseArtifactsFromMessage } from "@/lib/utils/artifact-parser";

export const ArtifactDetector: React.FC = () => {
  const { addArtifact, openArtifact, currentArtifact, isPaneOpen, getArtifactsByMessageId } = useArtifacts();
  const messageRef = useRef<any>(null);
  const processedRef = useRef<Set<string>>(new Set());

  // Try to get message data from MessagePrimitive context
  // We'll access it through the DOM or runtime if needed
  useEffect(() => {
    // Get the message element from the DOM
    const messageElement = document.querySelector('[data-role="assistant"]');
    if (!messageElement) return;

    // Find the message ID from data attributes or parent
    const messageId = messageElement.getAttribute('data-message-id') || 
                     (messageElement.closest('[data-message-id]') as HTMLElement)?.getAttribute('data-message-id') ||
                     `msg-${Date.now()}`;

    // Get text content from the message
    const textContent = messageElement.textContent || "";

    // Parse artifacts if we haven't processed this message yet
    if (!processedRef.current.has(messageId) && textContent) {
      const artifacts = parseArtifactsFromMessage(textContent, messageId);
      
      artifacts.forEach((artifact) => {
        addArtifact(artifact);
      });
      
      processedRef.current.add(messageId);
    }
  }, [addArtifact]);

  // For now, we'll show artifacts that match any message ID pattern
  // In a real implementation, we'd track the specific message ID
  const allArtifacts = useArtifacts().artifacts;
  const recentArtifacts = allArtifacts.slice(-5); // Show last 5 artifacts as a fallback

  if (recentArtifacts.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {recentArtifacts.map((artifact) => (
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

