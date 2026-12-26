"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/services/api/api-error";
import { sendAiMessage } from "../services/ai.service";
import type { ChatMessage } from "../types/ai.types";

export function useAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmedContent = content.trim();

      if (!trimmedContent || isLoading) {
        return;
      }

      const userMessage: ChatMessage = {
        id: `${Date.now()}-user`,
        role: "user",
        content: trimmedContent,
      };

      const updatedMessages = [...messages, userMessage];

      setMessages(updatedMessages);
      setIsLoading(true);
      setError(null);

      try {
        const apiMessages = updatedMessages
          .slice(-12)
          .map(({ role, content: messageContent }) => ({
            role,
            content: messageContent,
          }));

        const reply = await sendAiMessage(apiMessages);

        const assistantMessage: ChatMessage = {
          id: `${Date.now()}-model`,
          role: "model",
          content: reply,
        };

        setMessages([...updatedMessages, assistantMessage]);
      } catch (requestError) {
        const errorMessage = getApiErrorMessage(
          requestError,
          "The AI assistant is temporarily unavailable. Please try again.",
        );

        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading],
  );

  const clearChat = useCallback(() => {
    if (isLoading) {
      return;
    }

    setMessages([]);
    setError(null);
  }, [isLoading]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  };
}
