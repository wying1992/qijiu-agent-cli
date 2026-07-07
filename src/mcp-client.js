/**
 * MCP 客户端 — 按模块连接并调用工具
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

// 模块 → MCP 路径
const MODULE_PATHS = {
  company:   "/mcp/company/stream",
  risk:      "/mcp/risk/stream",
  ipr:       "/mcp/ipr/stream",
  operation: "/mcp/operation/stream",
  history:   "/mcp/history/stream",
  industry:  "/mcp/industry/stream",
};

export async function connectAndCall(config, moduleName, toolName, rawArgs) {
  const { app_key, app_secret, server = "https://mcp.79cloud.cn" } = config;
  const baseUrl = server.replace(/\/$/, "");
  const path = MODULE_PATHS[moduleName];

  if (!path) {
    throw new Error(`未知模块: ${moduleName}。可用: ${Object.keys(MODULE_PATHS).join(", ")}`);
  }

  // 连接 MCP Server
  const transport = new StreamableHTTPClientTransport(new URL(`${baseUrl}${path}`), {
    requestInit: {
      headers: {
        "X-App-Key": app_key,
        "X-App-Secret": app_secret,
      },
    },
  });
  const client = new Client({ name: "qijiu-cli", version: "1.0.0" }, { capabilities: {} });
  await client.connect(transport);

  // 获取工具列表，验证工具名
  const { tools } = await client.listTools();
  const tool = tools.find((t) => t.name === toolName);
  if (!tool) {
    const names = tools.map((t) => t.name).join(", ");
    throw new Error(`工具 "${toolName}" 不存在。\n${moduleName} 下可用: ${names}`);
  }

  // 解析参数
  const args = parseArgs(rawArgs, tool.inputSchema);

  // 调用工具
  const result = await client.callTool({ name: toolName, arguments: args });

  // 格式化输出
  const output = result.content
    .map((c) => (c.type === "text" ? c.text : JSON.stringify(c)))
    .join("\n");

  try { await client.close(); } catch {}
  return output;
}

function parseArgs(rawArgs, inputSchema) {
  if (!rawArgs || rawArgs.length === 0) return {};
  const schema = inputSchema?.properties || {};
  const keys = Object.keys(schema);

  if (rawArgs.length === 1 && keys.length >= 1) {
    return { [keys[0]]: rawArgs[0] };
  }

  const args = {};
  for (let i = 0; i < rawArgs.length; i++) {
    if (rawArgs[i].startsWith("--")) {
      const key = rawArgs[i].replace(/^--/, "");
      const val = rawArgs[i + 1] && !rawArgs[i + 1].startsWith("--") ? rawArgs[++i] : null;
      if (val !== null) args[key] = val;
    }
  }
  return args;
}
