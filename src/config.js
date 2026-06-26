/**
 * 配置管理 — 读写 ~/.qijiu/config.json
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const CONFIG_DIR = path.join(os.homedir(), ".qijiu");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

export function loadConfig() {
  if (!fs.existsSync(CONFIG_FILE)) return null;
  try { return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8")); } catch { return null; }
}

export function saveConfig(config) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
}

export function getConfig() {
  const cfg = loadConfig();
  if (!cfg) {
    console.error("❌ 未初始化，请先运行: qijiu init --key <app_key> --secret ***");
    process.exit(1);
  }
  return cfg;
}
