"use client";

import { Assistant } from '@/app/assistant';
import { useEffect, useState } from 'react';
import type { UIMessage } from 'ai';

export function ChatPageClient({ chatId }: { chatId: string }) {
  const [initialMessages, setInitialMessages] = useState<UIMessage[] | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadMessages() {
      try {
        // First, check sessionStorage for temporary messages (from navigation)
        const tempMessagesKey = `chat-messages-${chatId}`;
        const tempFlagKey = `chat-messages-temp-${chatId}`;
        const tempMessagesJson = sessionStorage.getItem(tempMessagesKey);
        const isTemp = sessionStorage.getItem(tempFlagKey) === 'true';

        if (tempMessagesJson && isTemp) {
          try {
            const tempMessages = JSON.parse(tempMessagesJson) as UIMessage[];
            if (tempMessages && tempMessages.length > 0) {
              // Use temporary messages from sessionStorage
              setInitialMessages(tempMessages);
              // Clear the temporary storage
              sessionStorage.removeItem(tempMessagesKey);
              sessionStorage.removeItem(tempFlagKey);
              setIsLoading(false);
              return;
            }
          } catch (error) {
            console.error('Failed to parse temporary messages:', error);
            // Fall through to load from database
          }
        }

        // If no temporary messages, try to load from database via API
        try {
          const response = await fetch(`/api/chat?chatId=${chatId}`);
          if (response.ok) {
            const data = await response.json();
            const messages = data.messages as UIMessage[] | undefined;
            setInitialMessages(messages && messages.length > 0 ? messages : undefined);
          } else {
            // Chat doesn't exist yet (still being created), show Assistant without initialMessages
            // The runtime will handle the streaming messages
            console.log('Chat not found yet, showing Assistant for streaming messages');
            setInitialMessages(undefined);
          }
        } catch (error) {
          // Chat doesn't exist yet or error loading, show Assistant without initialMessages
          console.log('Error loading chat, showing Assistant for streaming messages:', error);
          setInitialMessages(undefined);
        }
      } catch (error) {
        console.error('Error loading messages:', error);
        setInitialMessages(undefined);
      } finally {
        setIsLoading(false);
      }
    }

    loadMessages();
  }, [chatId]);

  if (isLoading) {
    // Show loading state or return null - the Assistant will handle empty state
    return <Assistant chatId={chatId} initialMessages={undefined} />;
  }

  return <Assistant chatId={chatId} initialMessages={initialMessages} />;
}

