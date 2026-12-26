export type ChatRole = "user" | "model";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

export interface AiApiMessage {
  role: ChatRole;
  content: string;
}

export interface AiChatResponse {
  reply: string;
}
