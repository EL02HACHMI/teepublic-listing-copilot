const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist", "teepublic-listing-copilot");
const runtimeFiles = ["manifest.json", "core.js", "ai.js", "content.js", "popup.html", "popup.css", "popup.js"];

fs.mkdirSync(output, { recursive: true });
for (const file of runtimeFiles) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
console.log(`Extension prête à charger dans Chrome : ${output}`);
