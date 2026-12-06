const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Core = require("../core.js");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("application shell loads its core, stylesheet and application", () => {
  const html = read("index.html");
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /src="core\.js"/);
  assert.match(html, /src="app\.js"/);
  assert.match(html, /<main\b/);
});

test("all HTML IDs are unique and required product controls exist", () => {
  const html = read("index.html");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size, "HTML IDs must be unique");
  for (const id of ["title","idea","platform","duration","scene-count","ratio","style","language","character","audio","extra","voice","generate","scenes","timeline","output","copy","export-json","import-file","quality-list"]) {
    assert.ok(ids.includes(id), "Missing control: " + id);
  }
});

test("duration allocation always sums to the requested runtime", () => {
  for (const [seconds, count] of [[30,6],[45,8],[60,10],[15,3],[120,7]]) {
    const parts = Core.allocateDurations(seconds, count);
    assert.equal(parts.length, count);
    assert.equal(parts.reduce((a,b) => a+b, 0), seconds);
    assert.ok(parts.every(n => Number.isInteger(n) && n >= 1));
  }
});

test("storyboard creation produces editable scenes with balanced timing", () => {
  const scenes = Core.createScenes("A cat finds a warm shelter", 8, 45);
  assert.equal(scenes.length, 8);
  assert.equal(scenes.reduce((sum, s) => sum + s.duration, 0), 45);
  assert.ok(scenes.every(s => s.title && s.description && s.camera));
});

test("production prompt includes the supplied creative brief and shot list", () => {
  const fields = {
    title: "Winter Cat Story", idea: "Build a warm shelter for a stray cat.",
    platform: "Instagram Reels", duration: "30", "scene-count": "3",
    ratio: "9:16 vertical", style: "cinematic 3D", language: "Uzbek",
    character: "Orange cat with a small white chest patch.", audio: "Soft winter ambience.",
    extra: "Slow camera movement.", voice: "Sovuq kunlarda mehr kerak."
  };
  const scenes = Core.createScenes(fields.idea, 3, 30);
  const prompt = Core.buildPrompt({version:2, fields, scenes});
  for (const fragment of ["Winter Cat Story","Build a warm shelter","SHOT-BY-SHOT STORYBOARD","Orange cat","Soft winter ambience","Sovuq kunlarda mehr kerak","NEGATIVE CONSTRAINTS","DELIVERY CHECKLIST"]) {
    assert.ok(prompt.includes(fragment), "Prompt missing: " + fragment);
  }
});

test("prompt generation rejects an empty idea", () => {
  assert.throws(() => Core.buildPrompt({version:2, fields:{idea:""}, scenes:[]}), /g‘oyasini/);
});

test("project import validates shape, caps fields and migrates legacy durations", () => {
  const project = Core.normalizeProject({
    version:1,
    fields:{title:"Old project", idea:"Legacy idea", "scene-count":"1"},
    scenes:[{title:"Old scene", description:"A shot", camera:"Wide", duration:"5s"}]
  });
  assert.equal(project.version, 2);
  assert.equal(project.fields.title, "Old project");
  assert.equal(project.scenes[0].duration, 5);
  assert.throws(() => Core.normalizeProject({version:2, scenes:[]}), /loyiha fayli/);
});

test("quality gate reports missing creative details", () => {
  const checks = Core.qualityChecks({version:2, fields:{idea:"A story"}, scenes:[]});
  assert.equal(checks.find(c => c.label === "Asosiy g‘oya kiritilgan").ok, true);
  assert.equal(checks.find(c => c.label === "Qahramon davomiyligi belgilangan").ok, false);
});

test("interactive application features are wired and no external runtime is required", () => {
  const js = read("app.js");
  for (const feature of ["add-scene","export-markdown","import-file","localStorage","qualityChecks","createScenes","data-action"]) {
    assert.ok(js.includes(feature), "Missing feature wiring: " + feature);
  }
  assert.doesNotMatch(js, /https?:\/\//, "Application script should not call remote services");
});

test("quality gate detects mismatched scene runtime", () => {
  const fields = { idea: "A short story", duration: "30" };
  const scenes = Core.createScenes(fields.idea, 3, 30);
  assert.equal(Core.qualityChecks({version:2, fields, scenes}).find(c => c.label === "Sahna davomiyligi targetga mos").ok, true);
  scenes[0].duration += 1;
  assert.equal(Core.qualityChecks({version:2, fields, scenes}).find(c => c.label === "Sahna davomiyligi targetga mos").ok, false);
});

test("production prompt refuses an empty storyboard instead of exporting stale content", () => {
  assert.throws(() => Core.buildPrompt({version:2, fields:{idea:"A story"}, scenes:[]}), /Kamida bitta sahna/);
});
