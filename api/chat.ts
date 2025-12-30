import { convertToCoreMessages, streamText, type UIMessage } from "ai";
import { openai } from "@ai-sdk/openai";

export const config = { runtime: "edge" };

function corsHeaders(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
}

export default async function handler(req: Request) {
  const origin = req.headers.get("origin");

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders(origin)
    });
  }

  const body = (await req.json()) as { messages?: UIMessage[] };
  const uiMessages = Array.isArray(body.messages) ? body.messages : [];
  const modelMessages = convertToCoreMessages(
    uiMessages.map(({ id: _id, ...rest }) => rest)
  );

  const result = streamText({
    model: openai("gpt-4o-mini"),
    messages: modelMessages
  });

  return result.toDataStreamResponse({
    headers: corsHeaders(origin)
  });
}
