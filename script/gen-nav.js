#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const readme = path.join(root, "README.md");
const start = "<!-- specs:start -->";
const end = "<!-- specs:end -->";
const contents = fs.readFileSync(readme, "utf8");
const first = contents.indexOf(start);
const last = contents.indexOf(end);
if (first < 0 || last < first || contents.lastIndexOf(start) !== first || contents.lastIndexOf(end) !== last) {
  throw new Error("Expected one pair of specification markers in README.md");
}

const specs = fs.readdirSync(path.join(root, "src/specs"))
  .filter((file) => file.endsWith(".spec.md"))
  .sort()
  .map((file) => {
    const text = fs.readFileSync(path.join(root, "src/specs", file), "utf8");
    const title = text.match(/^# (.+)$/m)?.[1];
    if (!title) throw new Error("Missing specification title in " + file);
    return "- [" + title + "](src/specs/" + encodeURIComponent(file) + ")";
  });
if (!specs.length) throw new Error("No Markdown specifications found");

const updated = contents.slice(0, first + start.length) + "\n\n" +
  specs.join("\n") + "\n\n" + contents.slice(last);
if (contents !== updated) fs.writeFileSync(readme, updated);
