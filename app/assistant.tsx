"use client";

import * as React from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import { useChatRuntime } from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { UIMessage } from "ai";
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
import { usePathname, useRouter } from "next/navigation";
import { startTransition } from "react";

export const Assistant = ({ 
  chatId, 
  initialMessages = [] 
}: { 
  chatId?: string; 
  initialMessages?: UIMessage[] 
}) => {
  const [searchModalOpen, setSearchModalOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const redirectHandled = React.useRef(false);
  
  const runtime = useChatRuntime({
    id: chatId,
    messages: initialMessages,
  });

  // Intercept fetch calls to /api/chat to capture chatId from response headers
  // Redirect immediately when chatId is received, before AI response starts streaming
  React.useEffect(() => {
    if (chatId || pathname !== '/chat') {
      return;
    }

    // Reset redirect flag when on /chat page without chatId
    redirectHandled.current = false;

    // Store original fetch
    const originalFetch = window.fetch;
    
    // Override fetch to intercept /api/chat calls
    window.fetch = async (...args) => {
      const [url, options] = args;
      const urlString = typeof url === 'string' ? url : url.toString();
      
      // Make the request
      const response = await originalFetch(...args);
      
      // Check if this is a request to /api/chat
      if (urlString.includes('/api/chat')) {
        // Check if this is a POST request (method might be undefined for some fetch calls)
        const isPost = !options?.method || options?.method === 'POST';
        
        // Only intercept if we're on /chat page without chatId and haven't redirected yet
        if (isPost && pathname === '/chat' && !chatId && !redirectHandled.current) {
          // Read headers immediately (headers are available before stream consumption)
          const newChatId = response.headers.get('X-Chat-Id');
          
          if (newChatId) {
            redirectHandled.current = true;
            // Redirect immediately - use window.location.replace for reliable redirect
            // This ensures the navigation happens even if router.push fails
            console.log('🔄 Redirecting to /chat/' + newChatId);
            window.location.replace(`/chat/${newChatId}`);
          }
        }
      }
      
      return response;
    };
    
    // Cleanup: restore original fetch
    return () => {
      window.fetch = originalFetch;
    };
  }, [chatId, pathname, router]);

  const handleChatSelect = (chatId: string) => {
    if (chatId === 'new') {
      // Handle new chat creation - redirect to /chat page
      window.location.href = '/chat';
    } else {
      // Navigate to existing chat
      window.location.href = `/chat/${chatId}`;
    }
  };

  return (
    <ArtifactProvider>
      <AssistantInner 
        runtime={runtime}
        searchModalOpen={searchModalOpen}
        setSearchModalOpen={setSearchModalOpen}
        settingsOpen={settingsOpen}
        setSettingsOpen={setSettingsOpen}
        handleChatSelect={handleChatSelect}
      />
    </ArtifactProvider>
  );
};

const AssistantInner: React.FC<{
  runtime: ReturnType<typeof useChatRuntime>;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  handleChatSelect: (chatId: string) => void;
}> = ({ runtime, searchModalOpen, setSearchModalOpen, settingsOpen, setSettingsOpen, handleChatSelect }) => {
  const { currentArtifact, isPaneOpen, closePane, paneWidth, setPaneWidth } = useArtifacts();

  return (
    <AssistantRuntimeProvider runtime={runtime}>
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
    </AssistantRuntimeProvider>
  );
};
