const fs = require("node:fs");
const read = (f) => fs.readFileSync(__dirname + "/src/" + f, "utf8");
const icons = JSON.parse(read("icons.json"));
const license = fs.readFileSync(__dirname + "/NOTICE.txt", "utf8");
let code = ["model", "ui", "map", "analytics", "pages", "actions"]
  .map((f) => read(f + ".js"))
  .join("\n");
new Function(code);
let html =
  '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%2308998b%22/%3E%3Cpath d=%22M8 25V7L24 25V7%22 stroke=%22white%22 stroke-width=%224%22 fill=%22none%22/%3E%3C/svg%3E"><title>NexaIQ · Wi-Fi Campus</title><style>' +
  read("style.css") +
  '</style></head><body><div id="app"></div><div id="overlay"></div><div id="toast"></div><script id="nexa-script">const ICON=' +
  JSON.stringify(icons) +
  ",GEO=" +
  read("geo.json") +
  ";\n" +
  code +
  "</script><!-- Natural Earth / world-atlas · Lucide\n" +
  license.replaceAll("--", "–") +
  " --></body></html>";
fs.writeFileSync(__dirname + "/index.html", html);
