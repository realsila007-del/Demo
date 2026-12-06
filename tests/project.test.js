const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("application shell loads its stylesheet and script", () => {
  const html = read("index.html");
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /src="app\.js"/);
  assert.match(html, /<main\b/);
});

test("all required application controls have unique IDs", () => {
  const html = read("index.html");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size, "HTML IDs must be unique");
  for (const id of [
    "title", "idea", "platform", "duration", "scene-count", "ratio",
    "style", "language", "character", "audio", "extra", "voice",
    "generate", "scenes", "output", "copy", "export-json"
  ]) {
    assert.ok(ids.includes(id), `Missing required control: ${id}`);
  }
});

test("interactive controls are wired in the application script", () => {
  const js = read("app.js");
  for (const id of ["generate", "add-scene", "copy", "download-txt", "export-json", "reset"]) {
    assert.ok(js.includes(`$(" ${id}")`.replace(" ", "")) || js.includes(`$("#${id}")`), `Missing handler reference: ${id}`);
  }
  assert.match(js, /localStorage/);
  assert.match(js, /JSON\.stringify/);
});

test("privacy and project guidance are present", () => {
  const readme = read("README.md");
  assert.match(readme, /local storage/i);
  assert.match(readme, /does not generate or render video/i);
  assert.ok(fs.existsSync(path.join(root, "LICENSE")));
  assert.ok(fs.existsSync(path.join(root, "SECURITY.md")));
  assert.ok(fs.existsSync(path.join(root, "CONTRIBUTING.md")));
});