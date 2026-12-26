import { publicApiClient } from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type { AiApiMessage, AiChatResponse } from "../types/ai.types";

export async function sendAiMessage(
  messages: AiApiMessage[],
): Promise<string> {
  const response = await publicApiClient.post<ApiResponse<AiChatResponse>>(
    "/ai/chat",
    { messages },
  );

  return response.data.data.reply;
}
