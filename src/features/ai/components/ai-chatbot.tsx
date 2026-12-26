"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bot,
  Leaf,
  LoaderCircle,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Textarea from "@/components/ui/textarea";
import { useAiChat } from "../hooks/use-ai-chat";
import ChatMessage from "./chat-message";

const SUGGESTIONS = [
  "What are the different waste categories?",
  "How can I recycle plastic bottles?",
  "How can I reduce household waste?",
  "How does the collection process work?",
];

export default function AiChatbot() {
  const [input, setInput] = useState("");
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  } = useAiChat();

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = input.trim();

    if (!message || isLoading) {
      return;
    }

    setInput("");
    await sendMessage(message);
  }

  async function handleSuggestion(suggestion: string) {
    if (isLoading) {
      return;
    }

    setInput("");
    await sendMessage(suggestion);
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Leaf className="size-7" />
        </div>

        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
          EcoCycle AI Assistant
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Your Smart Waste Management Assistant
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          Ask questions about waste categories, recycling methods, responsible
          disposal, and general collection guidance.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="size-5" />
            </div>

            <div className="min-w-0">
              <h2 className="font-semibold text-foreground">
                Waste Management Assistant
              </h2>
              <p className="text-xs text-muted-foreground">
                General recycling guidance
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearChat}
            disabled={isLoading || messages.length === 0}
            aria-label="Clear conversation"
          >
            <RotateCcw className="size-4" />
            <span className="hidden sm:inline">Clear chat</span>
          </Button>
        </div>

        <div
          className="flex min-h-[420px] max-h-[600px] flex-col gap-5 overflow-y-auto bg-muted/20 p-4 sm:p-6"
          aria-live="polite"
          aria-label="Chat conversation"
        >
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sparkles className="size-8" />
              </div>

              <h3 className="text-lg font-semibold text-foreground">
                Hello! How can I help you?
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                I can help you understand waste categories, learn recycling
                methods, and explore ways to reduce waste.
              </p>

              <div className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSuggestion(suggestion)}
                    disabled={isLoading}
                    className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-3" role="status">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot className="size-5" />
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" />
                Thinking...
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}

          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-border bg-card p-4 sm:p-5"
        >
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask anything about waste management..."
              rows={2}
              maxLength={2000}
              disabled={isLoading}
              aria-label="Write your message"
              className="max-h-36 min-h-12 resize-y"
            />

            <Button
              type="submit"
              size="icon-lg"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="mb-0.5"
            >
              {isLoading ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
            </Button>
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            Press Enter to send. Use Shift + Enter for a new line.
          </p>
        </form>
      </div>

      <p className="mt-4 text-center text-xs leading-6 text-muted-foreground">
        AI responses provide general educational guidance. Always verify
        EcoCycle-specific accepted waste categories and platform information
        through the official platform.
      </p>
    </section>
  );
}
