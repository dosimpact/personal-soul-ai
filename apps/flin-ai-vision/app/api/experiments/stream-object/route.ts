import { openai } from "@ai-sdk/openai";
import { streamObject } from "ai";
import {
  videoTagSchema,
  videoTagItemSchema,
  recipeSchema,
  characterSchema,
  productSchema,
  notificationSchema,
  taskSchema,
  multiSelectSchema,
} from "./schema";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      mode,
      prompt,
      messages,
      schema: schemaType,
      enumValues,
      system,
      schemaName,
      schemaDescription,
      temperature,
      maxTokens,
      topP,
    } = body;

    // Validate mode
    if (!mode || !["object", "array", "no-schema", "enum"].includes(mode)) {
      return new Response(
        JSON.stringify({
          error: "Invalid mode. Must be one of: object, array, no-schema, enum",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Validate prompt or messages
    if (!prompt && !messages) {
      return new Response(
        JSON.stringify({ error: "Either prompt or messages is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Select schema based on schemaType
    const getSchema = () => {
      switch (schemaType) {
        case "videoTag":
          return videoTagSchema;
        case "videoTagItem":
          return videoTagItemSchema;
        case "recipe":
          return recipeSchema;
        case "character":
          return characterSchema;
        case "product":
          return productSchema;
        case "notification":
          return notificationSchema;
        case "task":
          return taskSchema;
        case "multiSelect":
          return multiSelectSchema;
        default:
          return videoTagSchema;
      }
    };

    // Build common options
    const commonOptions = {
      model: openai("gpt-4o"),
      ...(system && { system }),
      ...(temperature !== undefined && { temperature }),
      ...(maxTokens !== undefined && { maxTokens }),
      ...(topP !== undefined && { topP }),
      // Use messages if provided, otherwise use prompt
      ...(messages ? { messages } : { prompt }),
    };

    // Handle different modes
    switch (mode) {
      case "object": {
        const result = streamObject({
          ...commonOptions,
          output: "object",
          schema: getSchema(),
          ...(schemaName && { schemaName }),
          ...(schemaDescription && { schemaDescription }),
          onFinish: ({ object, error, usage }) => {
            console.log("Stream finished:", {
              hasObject: !!object,
              hasError: !!error,
              usage,
            });
          },
        });
        return result.toTextStreamResponse();
      }

      case "array": {
        const result = streamObject({
          ...commonOptions,
          output: "array",
          schema: getSchema(),
          ...(schemaName && { schemaName }),
          ...(schemaDescription && { schemaDescription }),
          onFinish: ({ object, error, usage }) => {
            console.log("Stream finished:", {
              hasObject: !!object,
              hasError: !!error,
              usage,
            });
          },
        });
        return result.toTextStreamResponse();
      }

      case "no-schema": {
        const result = streamObject({
          ...commonOptions,
          output: "no-schema",
          onFinish: ({ object, error, usage }) => {
            console.log("Stream finished:", {
              hasObject: !!object,
              hasError: !!error,
              usage,
            });
          },
        });
        return result.toTextStreamResponse();
      }

      case "enum": {
        if (
          !enumValues ||
          !Array.isArray(enumValues) ||
          enumValues.length === 0
        ) {
          return new Response(
            JSON.stringify({
              error:
                "enumValues is required for enum mode and must be a non-empty array",
            }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }

        const result = streamObject({
          ...commonOptions,
          output: "enum",
          enum: enumValues,
          onFinish: ({ object, error, usage }) => {
            console.log("Stream finished:", {
              hasObject: !!object,
              hasError: !!error,
              usage,
            });
          },
        });
        return result.toTextStreamResponse();
      }

      default:
        return new Response(JSON.stringify({ error: "Invalid mode" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
    }
  } catch (error) {
    console.error("Error in stream-object:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
