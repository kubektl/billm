import type { Artifact } from "@/lib/types/artifact";

/**
 * Parse artifacts from message content
 * Looks for code blocks marked with ```react or ```tsx that contain artifact markers
 */
export function parseArtifactsFromMessage(
  content: string,
  messageId?: string
): Artifact[] {
  const artifacts: Artifact[] = [];
  
  // Pattern to match code blocks that might be artifacts
  // We'll look for ```react or ```tsx blocks with specific markers
  const codeBlockRegex = /```(?:react|tsx|jsx)?\s*(?:artifact|interactive)?\s*\n([\s\S]*?)```/gi;
  
  let match;
  let index = 0;
  
  while ((match = codeBlockRegex.exec(content)) !== null) {
    const code = match[1].trim();
    
    // Check if this looks like an artifact (has React component structure)
    if (code.includes("export") || code.includes("const") && code.includes("= () =>")) {
      // Try to extract title from comments or component name
      const titleMatch = code.match(/(?:export\s+default\s+)?(?:const|function)\s+(\w+)/);
      const title = titleMatch ? titleMatch[1] : `Artifact ${index + 1}`;
      
      artifacts.push({
        id: `artifact-${messageId || 'temp'}-${index}`,
        title: title.replace(/([A-Z])/g, ' $1').trim() || `Artifact ${index + 1}`,
        code,
        timestamp: Date.now(),
        messageId,
      });
      
      index++;
    }
  }
  
  return artifacts;
}

/**
 * Extract artifact from a structured format
 * If the LLM provides artifacts in a specific format, parse them here
 */
export function extractArtifactFromStructuredData(data: any): Artifact | null {
  if (!data || typeof data !== 'object') return null;
  
  if (data.type === 'artifact' && data.code) {
    return {
      id: data.id || `artifact-${Date.now()}`,
      title: data.title || 'Interactive Artifact',
      description: data.description,
      code: data.code,
      timestamp: data.timestamp || Date.now(),
      messageId: data.messageId,
    };
  }
  
  return null;
}

