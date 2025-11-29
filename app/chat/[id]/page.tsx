import { loadChat } from '@/lib/db';
import { Assistant } from '@/app/assistant';
import { notFound } from 'next/navigation';

// Force dynamic rendering - this route should never be statically generated
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  try {
    const messages = await loadChat(id);
    // If messages are empty, don't pass initialMessages
    // This allows the runtime to show messages that are currently streaming
    // The runtime will have the messages from the ongoing stream
    return <Assistant chatId={id} initialMessages={messages.length > 0 ? messages : undefined} />;
  } catch (error) {
    // If chat doesn't exist yet (still being created), show Assistant without initialMessages
    // The runtime will handle the streaming messages
    console.log('Chat not found yet, showing Assistant for streaming messages');
    return <Assistant chatId={id} />;
  }
}
