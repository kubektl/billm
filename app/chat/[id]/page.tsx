import { loadChat } from '@/lib/db';
import { Assistant } from '@/app/assistant';
import { notFound } from 'next/navigation';
import { ChatPageClient } from './chat-page-client';

// Force dynamic rendering - this route should never be statically generated
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // Use client component to check sessionStorage for temporary messages
  // This handles the case where we navigate from /chat with streaming messages
  return <ChatPageClient chatId={id} />;
}
