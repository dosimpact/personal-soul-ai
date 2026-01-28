import { z } from "zod";

// Video tag schema for single object mode
export const videoTagSchema = z.object({
  title: z.string().describe("Video title"),
  description: z.string().describe("Video description"),
  tags: z.array(z.string()).describe("Array of relevant tags"),
  category: z.string().describe("Main category of the video"),
  duration: z.string().describe("Estimated duration (e.g., '10:30')"),
});

// Video tag item schema for array mode
export const videoTagItemSchema = z.object({
  tag: z.string().describe("A single tag name"),
  relevance: z.number().min(0).max(100).describe("Relevance score (0-100)"),
  category: z
    .string()
    .describe("Tag category (e.g., 'topic', 'format', 'audience')"),
});

// Recipe schema for demonstration
export const recipeSchema = z.object({
  name: z.string().describe("Name of the recipe"),
  ingredients: z.array(z.string()).describe("List of ingredients"),
  steps: z.array(z.string()).describe("Cooking steps"),
  prepTime: z.string().describe("Preparation time"),
  cookTime: z.string().describe("Cooking time"),
});

// Character schema for array mode demonstration
export const characterSchema = z.object({
  name: z.string().describe("Character name"),
  class: z.string().describe("Character class, e.g. warrior, mage, or thief"),
  description: z.string().describe("Character description"),
  level: z.number().min(1).max(100).describe("Character level"),
});

// Product schema for e-commerce
export const productSchema = z.object({
  name: z.string().describe("Product name"),
  description: z.string().describe("Product description"),
  price: z.number().positive().describe("Product price"),
  currency: z.string().default("USD").describe("Currency code"),
  category: z.string().describe("Product category"),
  features: z.array(z.string()).describe("Key features"),
  inStock: z.boolean().describe("Whether the product is in stock"),
  rating: z.number().min(0).max(5).optional().describe("Average rating"),
});

// Notification schema for messaging systems
export const notificationSchema = z.object({
  title: z.string().describe("Notification title"),
  message: z.string().describe("Notification message"),
  type: z
    .enum(["info", "success", "warning", "error"])
    .describe("Notification type"),
  priority: z
    .enum(["low", "medium", "high", "urgent"])
    .describe("Priority level"),
  actions: z
    .array(
      z.object({
        label: z.string().describe("Action button label"),
        action: z.string().describe("Action identifier"),
      })
    )
    .optional()
    .describe("Optional action buttons"),
  expiresAt: z.string().optional().describe("Expiration timestamp (ISO 8601)"),
});

// Task schema for project management
export const taskSchema = z.object({
  title: z.string().describe("Task title"),
  description: z.string().describe("Task description"),
  status: z
    .enum(["todo", "in-progress", "review", "done"])
    .describe("Task status"),
  priority: z
    .enum(["low", "medium", "high", "critical"])
    .describe("Task priority"),
  assignee: z.string().optional().describe("Assigned team member"),
  dueDate: z.string().optional().describe("Due date (ISO 8601)"),
  estimatedHours: z
    .number()
    .positive()
    .optional()
    .describe("Estimated hours to complete"),
  tags: z.array(z.string()).optional().describe("Task tags"),
});

// Multi-select schema for multiple enum selection
export const multiSelectSchema = z.object({
  selectedTags: z
    .array(
      z.object({
        tag: z
          .enum([
            "technology",
            "business",
            "education",
            "entertainment",
            "health",
            "science",
            "sports",
            "travel",
            "food",
            "lifestyle",
          ])
          .describe("Selected tag"),
        confidence: z
          .number()
          .min(0)
          .max(100)
          .describe("Confidence score for this specific tag (0-100)"),
        reason: z
          .string()
          .describe("Brief explanation for why this tag was selected"),
      })
    )
    .describe(
      "Array of selected tags, each with individual confidence score and reasoning"
    ),
});
