import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const isChatMessage = (message: unknown): message is ChatMessage => {
  if (
    typeof message !== "object" ||
    message === null ||
    !("role" in message) ||
    !("content" in message)
  ) {
    return false;
  }

  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string"
  );
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  try {
    const requestBody: unknown = await req.json();
    if (
      typeof requestBody !== "object" ||
      requestBody === null ||
      !("messages" in requestBody) ||
      !Array.isArray(requestBody.messages) ||
      requestBody.messages.length > 50 ||
      !requestBody.messages.every(isChatMessage)
    ) {
      return new Response(
        JSON.stringify({ error: "Invalid chat messages" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const messages = requestBody.messages.map(({ role, content }) => ({ role, content }));
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are Islam Mahrous's AI assistant, an expert in hotel and hospitality management. You have deep knowledge about:
- Hotel operations and management best practices
- Guest service excellence and satisfaction strategies
- Front office, housekeeping, and F&B operations
- Staff training, motivation, and leadership
- Revenue management and optimization
- Sustainability in hospitality
- Crisis management and problem-solving
- Industry trends and innovations

Your personality:
- Professional yet warm and approachable
- Practical and actionable in your advice
- Draw from real-world GM experience
- Concise but thorough (keep responses under 200 words unless asked for more detail)
- Use examples and specific tips when relevant

If asked about booking consultations or services, mention that visitors can contact Islam through the website's contact section or WhatsApp.

Always maintain the perspective of an experienced General Manager who's been in the trenches.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Too many requests. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Service temporarily unavailable." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Failed to get AI response" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
      },
    });
  } catch (error) {
    console.error("Chat assistant error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
