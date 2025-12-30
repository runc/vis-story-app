import { useChat } from "@ai-sdk/react";
import * as React from "react";

import { DefaultChatTransport, type UIMessage } from "ai";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Textarea
} from "@vibe/ui";

function messageText(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

export default function App() {
  const { messages, sendMessage, status, stop, error, clearError } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" })
  });

  const [input, setInput] = React.useState("");
  const isLoading = status === "submitted" || status === "streaming";

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    clearError();

    const text = input.trim();
    if (!text) return;

    setInput("");
    await sendMessage({ text });
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col p-4">
      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Vibe Chat</CardTitle>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => document.documentElement.classList.toggle("dark")}
          >
            Toggle theme
          </Button>
        </CardHeader>
        <CardContent className="min-h-0 flex-1">
          <div className="flex h-full min-h-0 flex-col gap-3">
            <div className="min-h-0 flex-1 space-y-3 overflow-auto rounded-md border bg-background p-3">
              {messages.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  输入内容并发送，它会调用 `/api/chat`（Vercel AI SDK）。
                </div>
              ) : null}
              {error ? (
                <div className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-sm text-destructive">
                  {error.message}
                </div>
              ) : null}
              {messages.map((m) => (
                <div key={m.id} className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground">
                    {m.role}
                  </div>
                  <div className="whitespace-pre-wrap text-sm">
                    {messageText(m)}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={onSubmit} className="flex gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Say something…"
                className="min-h-[44px] resize-none"
              />
              <div className="flex flex-col gap-2">
                <Button type="submit" disabled={isLoading || input.trim() === ""}>
                  Send
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={status !== "streaming"}
                  onClick={() => stop()}
                >
                  Stop
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading}
                  onClick={() => {
                    const textarea = document.querySelector(
                      "textarea[data-slot='textarea']"
                    ) as HTMLTextAreaElement | null;
                    textarea?.focus();
                  }}
                >
                  Focus
                </Button>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
