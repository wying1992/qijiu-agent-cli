#!/usr/bin/env node
/**
 * qijiu-cli — 企久数据命令行工具
 *
 * 用法:
 *   qijiu init --key <app_key> --secret ***
 *   qijiu company get_company_baseinfo 阿里巴巴
 */
import { getConfig, saveConfig } from "../src/config.js";
import { connectAndCall } from "../src/mcp-client.js";

const args = process.argv.slice(2);

// ==================== init ====================
if (args[0] === "init") {
  const getArg = (flag) => {
    const idx = args.indexOf(flag);
    return idx >= 0 ? args[idx + 1] : null;
  };

  const app_key = getArg("--key") || getArg("-k");
  const app_secret = getArg("--secret") || getArg("-s");
  const server = getArg("--server") || "https://mcp.79cloud.cn";

  if (!app_key || !app_secret) {
    console.log("qijiu init — 绑定 API Key");
    console.log("");
    console.log("用法:");
    console.log("  qijiu init --key <app_key> --secret ***");
    console.log("  qijiu init --key <app_key> --secret *** --server <url>");
    process.exit(1);
  }

  saveConfig({ app_key, app_secret, server });
  console.log("✅ 配置已保存");
  console.log(`   Server: ${server}`);
  console.log(`   App Key: ${app_key.substring(0, 8)}...`);
  process.exit(0);
}

// ==================== 帮助 ====================
if (args.length === 0) {
  console.log("企久数据 CLI v1.0.0");
  console.log("");
  console.log("用法:");
  console.log("  qijiu init --key <key> --secret ***   绑定 API Key");
  console.log("  qijiu <模块> <工具名> <参数...>         查询");
  console.log("");
  console.log("模块:");
  console.log("  company     企业基座   (18 tools)");
  console.log("  risk        风控大脑   (8 tools)");
  console.log("  ipr         知产引擎   (7 tools)");
  console.log("  operation   经营罗盘   (8 tools)");
  console.log("  history     历史存档   (10 tools)");
  console.log("  person      董监高画像 (10 tools)");
  console.log("");
  console.log("示例:");
  console.log("  qijiu company get_company_baseinfo 阿里巴巴");
  console.log("  qijiu risk get_judicial_info 华为");
  console.log("  qijiu ipr get_patent_info 腾讯");
  process.exit(0);
}

// ==================== 执行查询 ====================
if (args.length < 2) {
  console.error("❌ 参数不足。格式: qijiu <模块> <工具名> <参数...>");
  process.exit(1);
}

const moduleName = args[0];
const toolName = args[1];
const toolArgs = args.slice(2);
const config = getConfig();

(async () => {
  try {
    const result = await connectAndCall(config, moduleName, toolName, toolArgs);
    console.log(result);
  } catch (e) {
    console.error(`❌ ${e.message}`);
    process.exit(1);
  }
})();
