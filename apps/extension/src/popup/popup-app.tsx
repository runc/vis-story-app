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

function normalizeBaseUrl(value: string | undefined) {
  if (!value) return "http://localhost:3000";
  return value.replace(/\/$/, "");
}

export default function PopupApp() {
  const apiBase = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);

  const { messages, sendMessage, status, stop, error, clearError } = useChat({
    transport: new DefaultChatTransport({ api: `${apiBase}/api/chat` })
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
    <div className="h-[540px] w-[420px] p-3">
      <Card className="flex h-full flex-col">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Vibe Extension</CardTitle>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => document.documentElement.classList.toggle("dark")}
          >
            Theme
          </Button>
        </CardHeader>
        <CardContent className="min-h-0 flex-1">
          <div className="flex h-full min-h-0 flex-col gap-2">
            <div className="min-h-0 flex-1 space-y-3 overflow-auto rounded-md border bg-background p-2">
              {messages.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  需要本地/线上可访问的 `/api/chat`。默认使用{" "}
                  <code className="rounded bg-muted px-1 py-0.5">
                    http://localhost:3000
                  </code>
                  。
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
                placeholder="Ask…"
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
              </div>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
