# Live Feed — Real-time streaming in your chat

<p>
  <a href="https://github.com/mcp-use/mcp-use">Built with <b>mcp-use</b></a>
  &nbsp;
  <a href="https://github.com/mcp-use/mcp-use">
    <img src="https://img.shields.io/github/stars/mcp-use/mcp-use?style=social" alt="mcp-use stars">
  </a>
</p>

Real-time activity feed MCP App showcasing live data streaming, server-sent notifications, and multi-session broadcasting. The widget updates in real-time as new events arrive.

## Try it now

Connect to the hosted instance:

```
https://floral-feather-c784m.run.mcp-use.com/mcp
```

Or open the [Inspector](https://inspector.manufact.com/inspector?autoConnect=https%3A%2F%2Ffloral-feather-c784m.run.mcp-use.com%2Fmcp) to test it interactively.

### Setup on ChatGPT

1. Open **Settings** > **Apps and Connectors** > **Advanced Settings** and enable **Developer Mode**
2. Go to **Connectors** > **Create**, name it "Live Feed", paste the URL above
3. In a new chat, click **+** > **More** and select the Live Feed connector

### Setup on Claude

1. Open **Settings** > **Connectors** > **Add custom connector**
2. Paste the URL above and save

## Features

- **Real-time updates** — live streaming data via server-sent notifications
- **Multi-session** — broadcast messages across connected clients
- **Auto-updates** — toggle automatic feed refresh
- **Activity feed widget** — rich live ticker with timestamps and categories

## Tools

| Tool | Description |
|------|-------------|
| `open-feed` | Open the live activity feed widget |
| `broadcast-message` | Broadcast a message to all connected sessions |
| `toggle-auto-updates` | Enable or disable automatic feed updates |
| `list-sessions` | List all active connected sessions |

## Available Widgets

| Widget | Preview |
|--------|---------|
| `activity-feed` | <img src="./repo-assets/widget-live-ticker.png" width="500" /> |

## Local development

```bash
git clone https://github.com/mcp-use/mcp-live-feed.git
cd mcp-live-feed
npm install
npm run dev
```

## Deploy

```bash
npx mcp-use deploy
```

## Built with

- [mcp-use](https://github.com/mcp-use/mcp-use) — MCP server framework

## License

MIT
