"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { Artifact } from "@/lib/types/artifact";

interface ArtifactContextType {
  artifacts: Artifact[];
  currentArtifact: Artifact | null;
  isPaneOpen: boolean;
  paneWidth: number;
  addArtifact: (artifact: Artifact) => void;
  registerArtifactsForMessage: (messageId: string, artifacts: Artifact[]) => void;
  openArtifact: (artifactId: string) => void;
  closePane: () => void;
  setPaneWidth: (width: number) => void;
  getArtifactsByMessageId: (messageId: string) => Artifact[];
}

const ArtifactContext = createContext<ArtifactContextType | undefined>(undefined);

export const ArtifactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [currentArtifact, setCurrentArtifact] = useState<Artifact | null>(null);
  const [isPaneOpen, setIsPaneOpen] = useState(false);
  const [paneWidth, setPaneWidth] = useState(600);

  const addArtifact = useCallback((artifact: Artifact) => {
    setArtifacts((prev) => {
      if (prev.some((a) => a.id === artifact.id)) {
        return prev;
      }
      return [...prev, artifact];
    });
  }, []);

  const registerArtifactsForMessage = useCallback(
    (messageId: string, newArtifacts: Artifact[]) => {
      if (!newArtifacts.length) return;
      setArtifacts((prev) => {
        const withoutMessage = prev.filter((artifact) => artifact.messageId !== messageId);
        const deduped = newArtifacts.filter(
          (artifact) =>
            !withoutMessage.some((existing) => existing.id === artifact.id) &&
            artifact.messageId === messageId,
        );
        return [...withoutMessage, ...deduped];
      });
    },
    [],
  );

  const openArtifact = useCallback((artifactId: string) => {
    const artifact = artifacts.find((a) => a.id === artifactId);
    if (artifact) {
      setCurrentArtifact(artifact);
      setIsPaneOpen(true);
    }
  }, [artifacts]);

  const closePane = useCallback(() => {
    setIsPaneOpen(false);
    // Keep currentArtifact so we can reopen it easily
  }, []);

  const getArtifactsByMessageId = useCallback((messageId: string) => {
    return artifacts.filter((a) => a.messageId === messageId);
  }, [artifacts]);

  return (
    <ArtifactContext.Provider
      value={{
        artifacts,
        currentArtifact,
        isPaneOpen,
        paneWidth,
        addArtifact,
        registerArtifactsForMessage,
        openArtifact,
        closePane,
        setPaneWidth,
        getArtifactsByMessageId,
      }}
    >
      {children}
    </ArtifactContext.Provider>
  );
};

export const useArtifacts = () => {
  const context = useContext(ArtifactContext);
  if (!context) {
    throw new Error("useArtifacts must be used within ArtifactProvider");
  }
  return context;
};

