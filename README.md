# XRelayBot MCP Server (`xrelaybot-mcp`)

[![Website](https://img.shields.io/badge/Website-xrelaybot.com-1B56FD?style=flat-square)](https://xrelaybot.com)
[![Remote MCP](https://img.shields.io/badge/Remote%20MCP-Streamable%20HTTP-0C8A5F?style=flat-square)](https://xrelaybot.com/mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

Connect your archived **X (Twitter)** long-form posts, expanded links, photos, AI summaries, 2T audio transcripts, and interactive visual mindmaps directly to **Claude Desktop, Claude Code, Cursor, Windsurf, OpenClaw, or any MCP-compatible AI Agent**.

> **Zero-OAuth X Archiving + 8-Channel Sync + Free Read-Only MCP Knowledge Base**
> Mention `@xrelaybot` under any X post (on mobile or web) → full `note_tweet` text & images auto-archive, sync to Slack / Notion / Discord / Telegram / Teams / Feishu / WeCom / Webhook, and become instantly searchable inside your AI coding & research tools.

---

## Option 1: Remote MCP Server (Recommended — Zero Local Install)

Use our hosted Streamable HTTP JSON-RPC 2.0 endpoint directly:

- **Endpoint**: `https://xrelaybot.com/mcp`
- **Server Card**: `https://xrelaybot.com/.well-known/mcp/server-card.json`
- **Docs (`llms.txt`)**: `https://xrelaybot.com/llms.txt`

### Claude Code / Cursor / MCP Client JSON

1. Sign in at **[xrelaybot.com/app?tab=api](https://xrelaybot.com/app?tab=api)** and generate your personal API key (`xr_live_...`).
2. Add the remote server to your MCP configuration:

```json
{
  "mcpServers": {
    "xrelaybot": {
      "url": "https://xrelaybot.com/mcp",
      "headers": {
        "Authorization": "Bearer xr_live_your_key_here"
      }
    }
  }
}
```

> Public tool `xrelay_pool_status` works even without an API key so you can test the endpoint immediately.

---

## Option 2: Local `stdio` MCP Server (Zero Dependencies, Node.js >= 18)

For MCP clients that prefer local `stdio` transport:

```json
{
  "mcpServers": {
    "xrelaybot": {
      "command": "node",
      "args": ["/path/to/xrelaybot-mcp/index.js"],
      "env": {
        "XRELAY_API_KEY": "xr_live_your_key_here"
      }
    }
  }
}
```

Or run directly:

```bash
git clone https://github.com/wechat-numbshark/xrelaybot-mcp.git
cd xrelaybot-mcp
XRELAY_API_KEY=xr_live_your_key_here node index.js
```

---

## Available Tools

| Tool | Description | Auth | Cost |
| :--- | :--- | :--- | :--- |
| `xrelay_pool_status` | Check live daily free community quota pool & capabilities | Optional | **Free** |
| `xrelay_list_posts` | List archived X posts with full long-form text, expanded URLs, AI summaries, 2T transcripts & mindmaps (supports pagination & folder shortcut codes) | Bearer Key | **Free** |
| `xrelay_search_posts` | Search your archived X knowledge base by keyword, `@author`, tag, or topic | Bearer Key | **Free** |
| `xrelay_save_post` | Archive & analyze an X post URL or raw note with optional AI summary & Markdown mindmap | Bearer Key | 1 save credit (0 if already archived) |

---

## How XRelayBot Captures X Posts

| Command on X | What Happens |
| :--- | :--- |
| `@xrelaybot` | Captures full `note_tweet` / article text + images + AI summary, syncs to your enabled channels |
| `@xrelaybot mm` | Generates an interactive collapsible AI visual mindmap + shareable read-only link |
| `@xrelaybot watch` | Monitors any creator and auto-archives/pushes every new post |
| `@xrelaybot 2t` | Streaming audio-to-text video transcription + summary |
| `@xrelaybot dl` | Direct MP4 video download |

- **No X password / OAuth write risk**: verify ownership once with a one-time code (`XR-XXXXXXXX`).
- **Per-channel field controls**: independently toggle AI Summary, Original X Text, Images, and Video Links across 8 channels.
- **Fair pricing**: free starter credits + 300/day shared community pool, optional **$9 2-year Credit Pack** (no subscription lock-in), or Pro ($9.9/mo).

---

## Quick Verification

Test the live Remote MCP endpoint right now with `curl`:

```bash
curl -s https://xrelaybot.com/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | jq .
```

## License

MIT — see [LICENSE](./LICENSE).
