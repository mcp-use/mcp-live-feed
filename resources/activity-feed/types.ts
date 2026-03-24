import { z } from "zod";

export const feedItemSchema = z.object({
  id: z.string(),
  type: z.enum(["broadcast", "welcome", "heartbeat", "tool-call"]),
  message: z.string(),
  timestamp: z.string(),
  sessionId: z.string().optional(),
});

export const propSchema = z.object({
  items: z.array(feedItemSchema).describe("Feed items"),
  sessionId: z.string().optional().describe("Current session ID"),
});

export type FeedItem = z.infer<typeof feedItemSchema>;
export type ActivityFeedProps = z.infer<typeof propSchema>;
