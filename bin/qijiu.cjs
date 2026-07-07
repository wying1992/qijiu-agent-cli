#!/usr/bin/env node
// qijiu-cli bin wrapper — CommonJS entry for npm global install
(async () => {
  const { default: main } = await import("../src/index.js");
})().catch((err) => {
  console.error("❌", err.message);
  process.exit(1);
});
