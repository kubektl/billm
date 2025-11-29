"use client";

import { Assistant } from '@/app/assistant';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { UIMessage } from 'ai';

// Force dynamic rendering - this page should never be statically generated
export const dynamic = 'force-dynamic';

export default function ChatPage() {
  const router = useRouter();
  const redirectHandled = useRef(false);

  useEffect(() => {
    // Reset when component mounts
    redirectHandled.current = false;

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
          // Navigate to /chat/[id] route immediately using replace
          // This will properly load the /chat/[id] page component
          // which will load messages and show the chat UI
          router.replace(`/chat/${chatId}`);
        }
      }
      
      return response;
    };
    
    // Cleanup
    return () => {
      window.fetch = originalFetch;
    };
  }, [router]);

  // Show chat interface without chatId - chatId will be created when user sends first message
  return <Assistant />;
}
