"use client";

import React, { useEffect } from "react";
import { useArtifacts } from "@/lib/contexts/artifact-context";
import { ArtifactTrigger } from "@/components/artifacts/artifact-trigger";
import type { Artifact } from "@/lib/types/artifact";

interface ArtifactCodeBlockProps {
  code: string;
  language?: string;
  messageId?: string;
}

export const ArtifactCodeBlock: React.FC<ArtifactCodeBlockProps> = ({ code, language, messageId }) => {
  const { addArtifact, openArtifact, currentArtifact, isPaneOpen, getArtifactsByMessageId } = useArtifacts();
  const artifactRef = React.useRef<Artifact | null>(null);

  // Check if this is a React/TSX code block that should be an artifact
  const isArtifact = language === "react" || language === "tsx" || language === "jsx" || 
                     (code.includes("export") && code.includes("React") || code.includes("const") && code.includes("= () =>"));

  useEffect(() => {
    if (!isArtifact || !code) return;

    // Extract component name for title
    const titleMatch = code.match(/(?:export\s+default\s+)?(?:const|function)\s+(\w+)/);
    const title = titleMatch ? titleMatch[1].replace(/([A-Z])/g, ' $1').trim() : "Interactive Artifact";

    // Generate a stable ID based on code content
    const codeHash = code.slice(0, 50).replace(/\s/g, '');
    const artifactId = `artifact-${messageId || 'temp'}-${codeHash}`;

    const artifact: Artifact = {
      id: artifactId,
      title,
      code: code.trim(),
      timestamp: Date.now(),
      messageId: messageId || undefined,
    };

    artifactRef.current = artifact;
    addArtifact(artifact);
  }, [code, language, messageId, isArtifact, addArtifact]);

  if (!isArtifact) return null;

  const artifacts = messageId ? getArtifactsByMessageId(messageId) : [];
  const artifact = artifactRef.current || artifacts[0];

  if (!artifact) return null;

  return (
    <div className="my-4">
      <ArtifactTrigger
        artifact={artifact}
        onClick={() => openArtifact(artifact.id)}
        isOpen={isPaneOpen && currentArtifact?.id === artifact.id}
      />
    </div>
  );
};

