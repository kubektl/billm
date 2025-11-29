"use client";

import { Assistant } from '@/app/assistant';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

// Force dynamic rendering - this page should never be statically generated
export const dynamic = 'force-dynamic';

export default function ChatPage() {
  const [newChatId, setNewChatId] = useState<string | null>(null);
  const router = useRouter();
  const redirectHandled = useRef(false);

  useEffect(() => {
    // Reset when component mounts
    redirectHandled.current = false;
    setNewChatId(null);

    // Store original fetch
    const originalFetch = window.fetch;
    
    // Override fetch to intercept /api/chat calls
    window.fetch = async (...args) => {
      const [url, options] = args;
      const urlString = typeof url === 'string' ? url : url.toString();
      
      const response = await originalFetch(...args);
      
      // Check if this is a POST to /api/chat
      if (urlString.includes('/api/chat') && 
          (!options?.method || options?.method === 'POST') &&
          !redirectHandled.current) {
        
        // Read headers immediately
        const chatId = response.headers.get('X-Chat-Id');
        
        if (chatId) {
          redirectHandled.current = true;
          // Update URL first using history API (doesn't trigger navigation)
          window.history.replaceState(null, '', `/chat/${chatId}`);
          // Update state immediately - this will trigger re-render with new chatId
          setNewChatId(chatId);
        }
      }
      
      return response;
    };
    
    // Cleanup
    return () => {
      window.fetch = originalFetch;
    };
  }, [router]);

  // Always render the same Assistant component instance
  // When newChatId is set, it will be passed as prop and component will update internally
  // This preserves the runtime state and messages
  return <Assistant chatId={newChatId || undefined} />;
}
