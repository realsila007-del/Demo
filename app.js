(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const Core = window.CreatorStudioCore;
  if (!Core) throw new Error("Creator Studio core module failed to load.");
  const ids = ["title","idea","platform","duration","scene-count","ratio","style","language","character","audio","extra","voice"];
  const KEY = "creator-studio-project-v2";
  let scenes = [];
  let lastPrompt = "";
  let generated = false;
  const read = (id) => $(id).value.trim();
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function project() { return { version: Core.VERSION, fields: Object.fromEntries(ids.map(id => [id, $(id).value])), scenes }; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(project())); $("save-state").textContent = "● Avtomatik saqlandi"; }
    catch { $("save-state").textContent = "Saqlanmadi — JSON eksport qiling"; }
  }
  function renderTimeline() {
    const total = scenes.reduce((sum, s) => sum + Number(s.duration || 0), 0);
    $("timeline").innerHTML = scenes.length ? '<div class="timeline-track">' + scenes.map((s, i) => {
      const width = total ? (Number(s.duration || 0) / total * 100) : 0;
      return '<div class="timeline-segment" style="width:' + width + '%" title="' + escapeHTML(s.title) + ': ' + s.duration + 's"><b>' + (i + 1) + '</b><span>' + s.duration + 's</span></div>';
    }).join("") + '</div><p class="timeline-total">Jami: <strong>' + total + ' soniya</strong> · ' + scenes.length + ' ta sahna</p>' : "";
  }
  function renderScenes() {
    const root = $("scenes");
    if (!scenes.length) { root.innerHTML = '<p class="empty">G‘oyani kiriting va production brief yarating.</p>'; renderTimeline(); return; }
    root.innerHTML = scenes.map((s, i) => '<article class="scene"><span class="scene-index">' + String(i + 1).padStart(2, "0") + '</span><div class="scene-fields"><input data-index="' + i + '" data-key="title" maxlength="100" aria-label="Sahna ' + (i + 1) + ' nomi" value="' + escapeHTML(s.title) + '" placeholder="Sahna nomi"><textarea data-index="' + i + '" data-key="description" maxlength="1200" aria-label="Sahna ' + (i + 1) + ' tavsifi" placeholder="Sahnada nima sodir bo‘ladi?">' + escapeHTML(s.description) + '</textarea><input data-index="' + i + '" data-key="camera" maxlength="240" aria-label="Kamera yo‘nalishi" value="' + escapeHTML(s.camera) + '" placeholder="Kamera yo‘nalishi"><label class="duration-field">Davomiylik (soniya)<input type="number" min="1" max="3600" data-index="' + i + '" data-key="duration" value="' + Number(s.duration || 1) + '"></label><div class="scene-tools"><button type="button" data-action="up" data-index="' + i + '" ' + (i === 0 ? "disabled" : "") + '>↑ Yuqoriga</button><button type="button" data-action="down" data-index="' + i + '" ' + (i === scenes.length - 1 ? "disabled" : "") + '>↓ Pastga</button><button type="button" data-action="duplicate" data-index="' + i + '">Nusxalash</button></div></div><button class="remove" data-action="remove" data-index="' + i + '" type="button" aria-label="Sahnani o‘chirish">×</button></article>').join("");
    renderTimeline();
  }
  function renderQuality() {
    const checks = Core.qualityChecks(project());
    $("quality-list").innerHTML = checks.map(c => '<li class="' + (c.ok ? "quality-ok" : "quality-missing") + '"><span>' + (c.ok ? "✓" : "○") + '</span><div><strong>' + c.label + '</strong><small>' + (c.ok ? "Tayyor" : c.detail) + '</small></div></li>').join("");
  }
  function refreshPrompt() {
    if (!generated) { renderQuality(); return; }
    try {
      lastPrompt = Core.buildPrompt(project());
      $("output").textContent = lastPrompt;
      $("status").textContent = "O‘zgarishlar promptga qo‘shildi.";
    } catch (error) { lastPrompt = ""; $("output").textContent = error.message; $("status").textContent = error.message; }
    renderQuality();
  }
  function build() {
    if (!read("idea")) { $("status").textContent = "Avval video g‘oyasini kiriting."; $("idea").focus(); return; }
    scenes = Core.createScenes(read("idea"), Number(read("scene-count")), Number(read("duration")));
    generated = true;
    renderScenes();
    refreshPrompt();
    $("status").textContent = "Production brief tayyor. Sahna matnlarini tahrir qilsangiz prompt avtomatik yangilanadi.";
    save();
  }
  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a"); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  async function copy(content, label) {
    if (!content) { $("status").textContent = "Nusxalash uchun matn yo‘q."; return; }
    try { await navigator.clipboard.writeText(content); $("status").textContent = label + " nusxalandi."; }
    catch { $("status").textContent = "Brauzer nusxalashga ruxsat bermadi. Matnni qo‘lda belgilang."; }
  }
  function markdown() {
    if (!lastPrompt) { $("status").textContent = "Avval production brief yarating."; return; }
    download("creator-studio-production-brief.md", lastPrompt, "text/markdown;charset=utf-8");
  }
  function applyTemplate(value) {
    const presets = {
      cinematic: { "style":"cinematic realistic 3D animation", "duration":"60", "scene-count":"8", "extra":"Use cinematic composition, motivated camera movement, layered depth, atmospheric lighting, and a clear emotional arc." },
      product: { "style":"photorealistic live action", "duration":"30", "scene-count":"6", "extra":"Show the product clearly from multiple useful angles. Use clean premium lighting, macro details, believable materials, and a concise visual benefit. Avoid unsupported claims." },
      horror: { "style":"cinematic realistic 3D animation", "duration":"45", "scene-count":"6", "audio":"Build suspense with restrained ambience, distant environmental sounds, and deliberate silence. No graphic violence.", "extra":"Create suspense through framing, pacing, shadows, and sound design. Keep it atmospheric rather than graphic." },
      documentary: { "style":"documentary realism", "duration":"60", "scene-count":"8", "extra":"Use observational camera work, grounded details, natural lighting, and a clear factual narrative. Do not invent factual claims." },
      animal: { "style":"cinematic realistic 3D animation", "duration":"30", "scene-count":"6", "character":"Keep the animal's species-specific appearance, fur or feather pattern, proportions, and identifying markings consistent in every shot.", "extra":"Prioritize believable animal movement, respectful portrayal, natural environments, and clear visual storytelling." }
    };
    const preset = presets[value]; if (!preset) return;
    Object.entries(preset).forEach(([id, val]) => { if ($(id)) $(id).value = val; });
    save(); renderQuality();
    $("status").textContent = "Shablon qo‘llandi. Endi g‘oyangizni kiriting.";
  }
  function restore() {
    try {
      const raw = localStorage.getItem(KEY) || localStorage.getItem("creator-studio-project-v1");
      if (!raw) return;
      const data = Core.normalizeProject(JSON.parse(raw));
      ids.forEach(id => { if (typeof data.fields[id] === "string") $(id).value = data.fields[id]; });
      scenes = data.scenes; generated = scenes.length > 0;
      if (generated) { renderScenes(); refreshPrompt(); }
      $("save-state").textContent = "● Oldingi loyiha tiklandi";
    } catch { $("save-state").textContent = "Saqlangan loyiha o‘qilmadi"; }
  }
  $("generate").addEventListener("click", build);
  $("template").addEventListener("change", e => applyTemplate(e.target.value));
  $("add-scene").addEventListener("click", () => {
    if (scenes.length >= 20) { $("status").textContent = "Bitta loyihada 20 tagacha sahna bo‘lishi mumkin."; return; }
    const durations = Core.allocateDurations(Number(read("duration")), scenes.length + 1);
    scenes.push({ title: "Yangi sahna", description: "Bu sahnada sodir bo‘ladigan harakatni aniq yozing.", camera: "Medium shot, smooth controlled movement", duration: durations.at(-1) });
    generated = true; renderScenes(); refreshPrompt(); save();
  });
  $("scenes").addEventListener("input", e => {
    const el = e.target;
    if (!el.matches("[data-index][data-key]")) return;
    const i = Number(el.dataset.index), key = el.dataset.key;
    if (!scenes[i] || !["title","description","camera","duration"].includes(key)) return;
    scenes[i][key] = key === "duration" ? Math.max(1, Math.min(3600, Number(el.value) || 1)) : el.value;
    renderTimeline(); refreshPrompt(); save();
  });
  $("scenes").addEventListener("click", e => {
    const btn = e.target.closest("[data-action]"); if (!btn) return;
    const i = Number(btn.dataset.index), action = btn.dataset.action;
    if (!scenes[i]) return;
    if (action === "remove") scenes.splice(i, 1);
    if (action === "duplicate" && scenes.length < 20) scenes.splice(i + 1, 0, { ...scenes[i], title: scenes[i].title + " (copy)" });
    if (action === "up" && i > 0) [scenes[i - 1], scenes[i]] = [scenes[i], scenes[i - 1]];
    if (action === "down" && i < scenes.length - 1) [scenes[i + 1], scenes[i]] = [scenes[i], scenes[i + 1]];
    renderScenes(); refreshPrompt(); save();
  });
  $("copy").addEventListener("click", () => copy(lastPrompt, "Prompt"));
  $("copy-voice").addEventListener("click", () => copy(read("voice"), "Ovoz matni"));
  $("download-txt").addEventListener("click", () => { if (lastPrompt) download("creator-studio-prompt.txt", lastPrompt, "text/plain;charset=utf-8"); else $("status").textContent = "Avval prompt yarating."; });
  $("download-voice").addEventListener("click", () => { if (read("voice")) download("voice-over.txt", read("voice"), "text/plain;charset=utf-8"); else $("status").textContent = "Ovoz matni bo‘sh."; });
  $("export-json").addEventListener("click", () => download("creator-studio-project.json", JSON.stringify(project(), null, 2), "application/json;charset=utf-8"));
  $("export-markdown").addEventListener("click", markdown);
  $("import-file").addEventListener("change", async e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    if (file.size > 1024 * 1024) { $("status").textContent = "JSON fayl 1 MB dan kichik bo‘lishi kerak."; e.target.value = ""; return; }
    try {
      const data = Core.normalizeProject(JSON.parse(await file.text()));
      ids.forEach(id => { $(id).value = data.fields[id] || ""; });
      scenes = data.scenes; generated = scenes.length > 0; lastPrompt = "";
      if (!generated) $("output").textContent = "Import qilingan loyihada hali storyboard yo‘q. G‘oya kiriting va brief yarating.";
      renderScenes(); refreshPrompt(); save();
      $("status").textContent = "Loyiha muvaffaqiyatli import qilindi.";
    } catch (error) { $("status").textContent = "Import xatosi: " + error.message; }
    e.target.value = "";
  });
  $("reset").addEventListener("click", () => {
    if (!confirm("Barcha maydonlar va saqlangan loyihani tozalaysizmi?")) return;
    localStorage.removeItem(KEY); localStorage.removeItem("creator-studio-project-v1");
    ids.forEach(id => { if (id === "title") $("title").value = "Mening yangi videom"; else if (["platform","duration","scene-count","ratio","style","language"].includes(id)) $(id).selectedIndex = 0; else $(id).value = ""; });
    scenes = []; generated = false; lastPrompt = "";
    $("output").textContent = "G‘oyangizni kiriting. Creator Studio sahnalar rejasini va ishlab chiqarish uchun batafsil promptni tuzadi.";
    $("status").textContent = "Loyiha tozalandi."; renderScenes(); renderQuality(); save();
  });
  ids.forEach(id => { $(id).addEventListener("input", () => { save(); if (id !== "idea" && generated) refreshPrompt(); else renderQuality(); }); $(id).addEventListener("change", () => { save(); if (generated) refreshPrompt(); }); });
  restore(); renderQuality();
})();