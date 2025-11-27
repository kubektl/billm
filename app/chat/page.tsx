import { Assistant } from '@/app/assistant';

// Force dynamic rendering - this page should never be statically generated
export const dynamic = 'force-dynamic';

export default function ChatPage() {
  // Show chat interface without chatId - chatId will be created when user sends first message
  return <Assistant />;
}
