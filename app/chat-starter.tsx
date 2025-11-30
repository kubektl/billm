"use client";

import * as React from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import { useChatRuntime } from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { useRouter } from "next/navigation";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchModal } from "@/components/search-modal";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import { SettingsModal } from "@/components/settings-modal";
import { ArtifactProvider, useArtifacts } from "@/lib/contexts/artifact-context";
import { ArtifactPane } from "@/components/artifacts/artifact-pane";
import type { UIMessage } from "ai";

// Component to track messages and store them for navigation
const MessageTracker: React.FC<{ 
  runtime: ReturnType<typeof useChatRuntime>;
  onMessagesChange: (messages: UIMessage[]) => void;
}> = ({ runtime, onMessagesChange }) => {
  React.useEffect(() => {
    // The runtime from useChatRuntime wraps the AI SDK's useChat hook
    // Try to access messages directly from runtime
    // @ts-ignore - accessing internal runtime state
    const messages = runtime?.messages || runtime?.thread?.messages;
    
    if (messages && Array.isArray(messages) && messages.length > 0) {
      onMessagesChange(messages);
    }
    
    // Subscribe to changes - check if runtime has a way to subscribe
    // @ts-ignore
    if (runtime?.subscribe) {
      // @ts-ignore
      const unsubscribe = runtime.subscribe(() => {
        // @ts-ignore
        const currentMessages = runtime?.messages || runtime?.thread?.messages;
        if (currentMessages && Array.isArray(currentMessages)) {
          onMessagesChange(currentMessages);
        }
      });
      
      return unsubscribe;
    }
    
    // If no subscribe method, poll for changes
    const interval = setInterval(() => {
      // @ts-ignore
      const currentMessages = runtime?.messages || runtime?.thread?.messages;
      if (currentMessages && Array.isArray(currentMessages) && currentMessages.length > 0) {
        onMessagesChange(currentMessages);
      }
    }, 100); // Check every 100ms
    
    return () => clearInterval(interval);
  }, [runtime, onMessagesChange]);
  
  return null;
};

// Dedicated component for /chat page - always shows welcome screen
export const ChatStarter = ({ onRuntimeReady, onMessagesChange }: { 
  onRuntimeReady?: (runtime: ReturnType<typeof useChatRuntime>) => void;
  onMessagesChange?: (messages: UIMessage[]) => void;
}) => {
  const [searchModalOpen, setSearchModalOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const router = useRouter();
  
  // No chatId - this is for starting a new chat
  const runtime = useChatRuntime({
    id: undefined,
    messages: [],
  });

  // Expose runtime to parent component
  React.useEffect(() => {
    if (onRuntimeReady) {
      onRuntimeReady(runtime);
    }
  }, [runtime, onRuntimeReady]);

  const handleChatSelect = (chatId: string) => {
    if (chatId === 'new') {
      // Already on new chat page
      return;
    } else {
      // Navigate to existing chat using Next.js router
      router.push(`/chat/${chatId}`);
    }
  };

  return (
    <ArtifactProvider>
      <AssistantRuntimeProvider runtime={runtime}>
        {onMessagesChange && <MessageTracker runtime={runtime} onMessagesChange={onMessagesChange} />}
        <ChatStarterInner 
          runtime={runtime}
          searchModalOpen={searchModalOpen}
          setSearchModalOpen={setSearchModalOpen}
          settingsOpen={settingsOpen}
          setSettingsOpen={setSettingsOpen}
          handleChatSelect={handleChatSelect}
        />
      </AssistantRuntimeProvider>
    </ArtifactProvider>
  );
};

const ChatStarterInner: React.FC<{
  runtime: ReturnType<typeof useChatRuntime>;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  handleChatSelect: (chatId: string) => void;
}> = ({ runtime, searchModalOpen, setSearchModalOpen, settingsOpen, setSettingsOpen, handleChatSelect }) => {
  const { currentArtifact, isPaneOpen, closePane, paneWidth, setPaneWidth } = useArtifacts();

  return (
    <>
      <SidebarProvider>
        <div className="flex h-dvh w-full pr-0.5 relative">
          <AppSidebar />
          <SidebarInset className={isPaneOpen ? "lg:mr-0" : ""}>
            <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
              <SidebarTrigger />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="#">
                      
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage></BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchModalOpen(true)}
                  className="h-8 w-8"
                >
                  <Search className="h-4 w-4" />
                  <span className="sr-only">Search chats</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSettingsOpen(true)}
                  className="h-8 w-8"
                >
                  <Settings className="h-4 w-4" />
                  <span className="sr-only">Settings</span>
                </Button>
                <ThemeToggle />
              </div>
            </header>
            <div className="flex-1 overflow-hidden">
              {/* Always show welcome screen - no chatId prop */}
              <Thread />
            </div>
          </SidebarInset>
          
          {/* Artifact Pane */}
          <ArtifactPane
            artifact={currentArtifact}
            isOpen={isPaneOpen}
            onClose={closePane}
            onResize={setPaneWidth}
            paneWidth={paneWidth}
          />
        </div>
      </SidebarProvider>
      <SearchModal 
        open={searchModalOpen} 
        onOpenChange={setSearchModalOpen}
        onChatSelect={handleChatSelect}
      />
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
};

