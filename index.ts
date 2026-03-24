import { MCPServer, text, widget } from "mcp-use/server";
import { z } from "zod";

const server = new MCPServer({
  name: "live-feed",
  title: "Live Feed",
  version: "1.0.0",
  description: "Real-time activity feed — showcasing notifications and sessions",
  baseUrl: process.env.MCP_URL || "http://localhost:3000",
  favicon: "favicon.ico",
  websiteUrl: "https://mcp-use.com",
  icons: [
    {
      src: "icon.svg",
      mimeType: "image/svg+xml",
      sizes: ["512x512"],
    },
  ],
});

server.use("mcp:*", async (ctx, next) => {
  console.log(`[MCP] ${ctx.method}`);
  return next();
});

type FeedItem = {
  id: string;
  type: "broadcast" | "welcome" | "heartbeat" | "tool-call";
  message: string;
  timestamp: string;
  sessionId?: string;
};

const feedItems: FeedItem[] = [];
let autoUpdateInterval: ReturnType<typeof setInterval> | null = null;

server.tool(
  {
    name: "open-feed",
    description: "Open the real-time activity feed",
    schema: z.object({}),
    widget: {
      name: "activity-feed",
      invoking: "Loading feed...",
      invoked: "Feed ready",
    },
  },
  async (_params, ctx) => {
    const sessionId = ctx.session?.sessionId ?? "unknown";

    const welcomeItem: FeedItem = {
      id: Date.now().toString(),
      type: "welcome",
      message: `Session ${sessionId.slice(0, 8)} connected`,
      timestamp: new Date().toISOString(),
      sessionId,
    };
    feedItems.push(welcomeItem);

    try {
      await server.sendNotificationToSession(sessionId, "notifications/message", {
        data: { item: welcomeItem },
      });
    } catch {}

    return widget({
      props: { items: feedItems.slice(-20), sessionId },
      output: text(`Feed opened with ${feedItems.length} items`),
    });
  }
);

server.tool(
  {
    name: "broadcast-message",
    description: "Broadcast a message to all connected sessions",
    schema: z.object({
      message: z.string().describe("Message to broadcast"),
    }),
  },
  async ({ message }) => {
    const item: FeedItem = {
      id: Date.now().toString(),
      type: "broadcast",
      message,
      timestamp: new Date().toISOString(),
    };
    feedItems.push(item);

    try {
      await server.sendNotification("notifications/message", {
        data: { item },
      });
    } catch {}

    return text(`Broadcasted: "${message}" to all sessions`);
  }
);

server.tool(
  {
    name: "toggle-auto-updates",
    description: "Toggle periodic heartbeat notifications (every 10 seconds)",
    schema: z.object({
      enabled: z.boolean().describe("Enable or disable"),
    }),
  },
  async ({ enabled }) => {
    if (enabled && !autoUpdateInterval) {
      autoUpdateInterval = setInterval(async () => {
        const item: FeedItem = {
          id: Date.now().toString(),
          type: "heartbeat",
          message: `Heartbeat at ${new Date().toLocaleTimeString()}`,
          timestamp: new Date().toISOString(),
        };
        feedItems.push(item);
        try {
          await server.sendNotification("notifications/message", {
            data: { item },
          });
        } catch {}
      }, 10000);
      return text("Auto-updates enabled (heartbeat every 10s)");
    } else if (!enabled && autoUpdateInterval) {
      clearInterval(autoUpdateInterval);
      autoUpdateInterval = null;
      return text("Auto-updates disabled");
    }
    return text(`Auto-updates already ${enabled ? "enabled" : "disabled"}`);
  }
);

server.tool(
  {
    name: "list-sessions",
    description: "List all currently connected sessions",
    schema: z.object({}),
  },
  async () => {
    const sessions = server.getActiveSessions();
    return text(
      `Active sessions (${sessions.length}):\n${sessions.map((s, i) => `  ${i + 1}. ${s}`).join("\n")}`
    );
  }
);

server.listen().then(() => {
  console.log("Server running");
});
