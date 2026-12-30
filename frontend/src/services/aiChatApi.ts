import { api } from "./api";

export interface AIChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIChatRequest {
  message: string;
  conversation_history: AIChatMessage[];
  scan_id?: number | null;
}

export interface AIChatResponse {
  success: boolean;
  model: string;
  scan_id: number | null;
  answer: string;
}

export async function sendAIChatMessage(
  request: AIChatRequest
): Promise<AIChatResponse> {
  return api.post<AIChatResponse>("/ai/chat", request);
}