import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const insightSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string" },
    focus_areas: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 4,
    },
    improvement_points: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 4,
    },
    supportive_actions: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 4,
    },
    encouragement: { type: "string" },
    caution: { type: "string" },
    urgent_support: { type: "boolean" },
  },
  required: [
    "summary",
    "focus_areas",
    "improvement_points",
    "supportive_actions",
    "encouragement",
    "caution",
    "urgent_support",
  ],
};

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });

    req.on("error", reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

function extractOutputText(payload) {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  const contentParts = payload.output?.flatMap((item) => item.content || []) || [];
  const text = contentParts
    .map((part) => part.text || "")
    .find((value) => typeof value === "string" && value.trim());

  return text?.trim() || "";
}

function createWellnessInsightPlugin(openAIApiKey) {
  const handleRequest = async (req, res) => {
    const pathname = req.url?.split("?")[0];

    if (pathname !== "/api/wellness-insights") {
      return false;
    }

    if (req.method !== "POST") {
      sendJson(res, 405, { error: "Method not allowed." });
      return true;
    }

    if (!openAIApiKey) {
      sendJson(res, 500, {
        error: "Missing OPENAI_API_KEY. Add it to your local .env file before generating AI insights.",
      });
      return true;
    }

    try {
      const payload = await readJsonBody(req);

      const openAIResponse = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAIApiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-5-mini",
          input: [
            {
              role: "system",
              content: [
                {
                  type: "input_text",
                  text: [
                    "You are a supportive wellness reflection assistant inside a mental health tracking app.",
                    "Analyze the supplied mood data, note text, journaling themes, habit completion, focus actions, and quick notes.",
                    "Provide practical, non-judgmental guidance without diagnosing, prescribing, or claiming certainty.",
                    "Keep every focus area and improvement point specific and actionable.",
                    "If the user data suggests crisis, self-harm, or urgent danger, set urgent_support to true and use caution to encourage immediate support from trusted people, professionals, or local emergency services.",
                  ].join(" "),
                },
              ],
            },
            {
              role: "user",
              content: [
                {
                  type: "input_text",
                  text: JSON.stringify(payload),
                },
              ],
            },
          ],
          text: {
            format: {
              type: "json_schema",
              name: "wellness_insight",
              strict: true,
              schema: insightSchema,
            },
          },
        }),
      });

      const responsePayload = await openAIResponse.json();

      if (!openAIResponse.ok) {
        sendJson(res, openAIResponse.status, {
          error: responsePayload?.error?.message || "OpenAI request failed.",
        });
        return true;
      }

      const outputText = extractOutputText(responsePayload);

      if (!outputText) {
        sendJson(res, 500, {
          error: "The AI response did not include any structured insight text.",
        });
        return true;
      }

      sendJson(res, 200, JSON.parse(outputText));
      return true;
    } catch (error) {
      sendJson(res, 500, {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected error while generating AI insights.",
      });
      return true;
    }
  };

  const registerMiddleware = (server) => {
    server.middlewares.use((req, res, next) => {
      handleRequest(req, res)
        .then((handled) => {
          if (!handled) {
            next();
          }
        })
        .catch(next);
    });
  };

  return {
    name: "wellness-insight-api",
    configureServer(server) {
      registerMiddleware(server);
    },
    configurePreviewServer(server) {
      registerMiddleware(server);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), createWellnessInsightPlugin(env.OPENAI_API_KEY)],
  };
});
