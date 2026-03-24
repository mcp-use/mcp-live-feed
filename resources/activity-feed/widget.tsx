import {
  McpUseProvider,
  useWidget,
  type WidgetMetadata,
} from "mcp-use/react";
import React, { useEffect, useRef } from "react";
import "../styles.css";
import { propSchema, type ActivityFeedProps, type FeedItem } from "./types";

export const widgetMetadata: WidgetMetadata = {
  description: "Real-time activity feed with live notifications",
  props: propSchema,
  exposeAsTool: false,
  metadata: {
    prefersBorder: true,
    invoking: "Loading feed...",
    invoked: "Feed ready",
  },
};

const TYPE_CONFIG: Record<
  FeedItem["type"],
  { icon: string; label: string; color: string; bg: string; dot: string }
> = {
  broadcast: {
    icon: "📢",
    label: "Broadcast",
    color: "text-blue-700 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-500/10",
    dot: "bg-blue-500",
  },
  welcome: {
    icon: "👋",
    label: "Welcome",
    color: "text-emerald-700 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    dot: "bg-emerald-500",
  },
  heartbeat: {
    icon: "💓",
    label: "Heartbeat",
    color: "text-gray-600 dark:text-gray-400",
    bg: "bg-gray-50 dark:bg-gray-500/10",
    dot: "bg-gray-400",
  },
  "tool-call": {
    icon: "🔧",
    label: "Tool Call",
    color: "text-purple-700 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-500/10",
    dot: "bg-purple-500",
  },
};

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

function FeedItemRow({ item }: { item: FeedItem }) {
  const cfg = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.broadcast;

  return (
    <div className="group flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors border-b border-gray-100 dark:border-gray-800 last:border-b-0">
      <span className="mt-0.5 text-base leading-none shrink-0">{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${cfg.bg} ${cfg.color}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </span>
          <span className="text-[11px] text-gray-400 dark:text-gray-500 tabular-nums">
            {relativeTime(item.timestamp)}
          </span>
        </div>
        <p className="text-sm text-gray-800 dark:text-gray-200 leading-snug truncate">
          {item.message}
        </p>
        {item.sessionId && (
          <span className="text-[10px] text-gray-400 dark:text-gray-600 font-mono">
            session:{item.sessionId.slice(0, 8)}
          </span>
        )}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-4 space-y-3 bg-white dark:bg-gray-950">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-start gap-3 animate-pulse">
          <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-4 w-16 rounded bg-gray-200 dark:bg-gray-700" />
              <div className="h-3 w-10 rounded bg-gray-100 dark:bg-gray-800" />
            </div>
            <div className="h-4 w-3/4 rounded bg-gray-100 dark:bg-gray-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="text-3xl mb-3">📡</div>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        No activity yet
      </p>
      <p className="text-xs text-gray-400 dark:text-gray-500 max-w-[200px]">
        Broadcast a message or enable auto-updates to see real-time items appear here.
      </p>
    </div>
  );
}

const ActivityFeed: React.FC = () => {
  const { props, isPending, sendFollowUpMessage } =
    useWidget<ActivityFeedProps>();

  const scrollRef = useRef<HTMLDivElement>(null);

  const items = props?.items ?? [];
  const sessionId = props?.sessionId;
  const sortedItems = [...items].reverse();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [items.length]);

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <LoadingSkeleton />
      </McpUseProvider>
    );
  }

  return (
    <McpUseProvider autoSize>
      <div className="flex flex-col max-h-[520px] bg-white dark:bg-gray-950">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Activity Feed
              </h3>
            </div>
            <span className="text-xs text-gray-400 dark:text-gray-500 tabular-nums">
              {items.length} item{items.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {sessionId && (
              <span className="text-[10px] text-gray-400 dark:text-gray-600 font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                {sessionId.slice(0, 8)}
              </span>
            )}
            <button
              onClick={() =>
                sendFollowUpMessage(
                  'Send a broadcast message saying hello'
                )
              }
              className="px-2.5 py-1 text-xs font-medium rounded-md bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
            >
              📢 Broadcast Test
            </button>
          </div>
        </div>

        {/* Feed list */}
        {sortedItems.length === 0 ? (
          <EmptyState />
        ) : (
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto overscroll-contain"
          >
            {sortedItems.map((item) => (
              <FeedItemRow key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </McpUseProvider>
  );
};

export default ActivityFeed;
