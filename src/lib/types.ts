export type ProviderId = "openai" | "openrouter";

export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  createdAt: number;
}

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  model: string;
}
