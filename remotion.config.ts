import { Config } from "@remotion/cli/config";
import { existsSync, readdirSync } from "node:fs";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setCrf(23); // keeps an 8-minute film small enough to send

// Cloud sessions: use the browser that is already installed.
const root = "/opt/pw-browsers";
if (existsSync(root)) {
  const dir = readdirSync(root).find((d) => d.startsWith("chromium_headless_shell-"));
  const exe = `${root}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`;
  if (dir && existsSync(exe)) Config.setBrowserExecutable(exe);
}
