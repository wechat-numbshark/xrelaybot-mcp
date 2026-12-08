#!/usr/bin/env node
/**
 * XRelayBot MCP Server (zero dependencies, stdio JSON-RPC 2.0)
 * Connects Claude Desktop, Cursor, Claude Code, Windsurf, or any MCP client
 * to your personal XRelayBot archive via https://xrelaybot.com/api/v1/posts.
 *
 * Env:
 *   XRELAY_API_KEY   (required) Your personal xr_live_... key from https://xrelaybot.com/app?tab=api
 *   XRELAY_BASE_URL  (optional) Defaults to https://xrelaybot.com
 */

import readline from "node:readline";

const API_KEY = process.env.XRELAY_API_KEY || "";
const BASE_URL = (process.env.XRELAY_BASE_URL || "https://xrelaybot.com").replace(/\/$/, "");

const TOOLS = [
  {
    name: "xrelay_pool_status",
    description:
      "Check XRelayBot's live daily free community quota pool and service capabilities. No API key required.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "xrelay_list_posts",
    description:
      "List your archived X (Twitter) posts from XRelayBot, including full long-form text, AI summaries, 2T audio transcripts, and Markdown mindmaps. Free read-only API.",
    inputSchema: {
      type: "object",
      properties: {
        page: { type: "number", description: "Page number (default 1)" },
        limit: { type: "number", description: "Items per page, 1-50 (default 15)" },
        folder: { type: "number", description: "Optional folder shortcut code (e.g. 1, 2)" },
      },
    },
  },
  {
    name: "xrelay_search_posts",
    description:
      "Search across your recently archived X posts in XRelayBot by keyword, author handle, or topic.",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string", description: "Search keyword or author handle" },
        limit: { type: "number", description: "Max matching posts to return (default 10)" },
      },
    },
  },
  {
    name: "xrelay_save_post",
    description:
      "Save and analyze an X (Twitter) post URL or raw note into your XRelayBot workspace (consumes 1 save credit unless already archived).",
    inputSchema: {
      type: "object",
      properties: {
        tweetUrl: { type: "string", description: "Optional X post URL (https://x.com/.../status/...)" },
        text: { type: "string", description: "Post text or note content" },
        folderCode: { type: "number", description: "Optional destination folder code" },
        summarize: { type: "boolean", description: "Generate AI summary (default true)" },
        mindmap: { type: "boolean", description: "Generate Markdown mindmap (default false)" },
      },
    },
  },
];

async function callApi(path, init = {}) {
  if (!API_KEY) {
    throw new Error(
      "Missing XRELAY_API_KEY. Generate your key at https://xrelaybot.com/app?tab=api and pass it in env."
    );
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(20000),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || `HTTP ${res.status}`);
  }
  return json;
}

async function handleToolCall(name, args = {}) {
  if (name === "xrelay_pool_status") {
    const res = await fetch(`${BASE_URL}/api/pool`, { signal: AbortSignal.timeout(15000) });
    const data = await res.json().catch(() => null);
    return JSON.stringify(
      { service: "XRelayBot", website: BASE_URL, mcpEndpoint: `${BASE_URL}/mcp`, pool: data },
      null,
      2
    );
  }

  if (name === "xrelay_list_posts") {
    const params = new URLSearchParams();
    if (args.page) params.set("page", String(args.page));
    if (args.limit) params.set("limit", String(Math.min(50, Math.max(1, Number(args.limit)))));
    if (args.folder) params.set("folder", String(args.folder));
    const data = await callApi(`/api/v1/posts?${params.toString()}`);
    return JSON.stringify(data, null, 2);
  }

  if (name === "xrelay_search_posts") {
    const q = String(args.query || "").trim().toLowerCase();
    const maxItems = Math.min(50, Math.max(1, Number(args.limit || 10)));
    const data = await callApi("/api/v1/posts?page=1&limit=50");
    const matches = (data.items || [])
      .filter((p) =>
        `${p.authorName} ${p.authorHandle} ${p.text} ${p.aiSummary || ""} ${(p.tags || []).join(" ")} ${p.transcriptText || ""}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, maxItems);
    return JSON.stringify({ query: args.query, totalMatches: matches.length, items: matches }, null, 2);
  }

  if (name === "xrelay_save_post") {
    const data = await callApi("/api/v1/posts", {
      method: "POST",
      body: JSON.stringify({
        tweetUrl: args.tweetUrl,
        text: args.text,
        folderCode: args.folderCode,
        summarize: args.summarize ?? true,
        mindmap: args.mindmap ?? false,
      }),
    });
    return JSON.stringify(data, null, 2);
  }

  throw new Error(`Unknown tool: ${name}`);
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }

  const { id, method, params } = req;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "xrelaybot-mcp", version: "1.1.0" },
        },
      });
      return;
    }

    if (method === "notifications/initialized") {
      return;
    }

    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }

    if (method === "tools/call") {
      const output = await handleToolCall(params?.name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: output }] },
      });
      return;
    }

    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        },
      });
    }
  }
});
