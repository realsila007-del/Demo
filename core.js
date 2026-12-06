(() => {
  "use strict";
  const VERSION = 2;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || min));
  function allocateDurations(totalSeconds, count) {
    const total = clamp(totalSeconds, 1, 3600);
    const length = clamp(count, 1, 20);
    const base = Math.floor(total / length);
    const remainder = total % length;
    return Array.from({ length }, (_, i) => base + (i < remainder ? 1 : 0));
  }
  function createScenes(idea, count, totalSeconds) {
    const beats = [
      ["HOOK", "Tomoshabinni darhol qiziqtiradigan eng kuchli vizual lahzani ko‘rsating."],
      ["SETUP", "Joy, vaqt, muhit va qahramonning boshlang‘ich holatini tushunarli qilib tanishtiring."],
      ["ACTION", "Asosiy harakatni bitta aniq, ko‘rinadigan va mantiqiy ketma-ketlikda ko‘rsating."],
      ["DEVELOPMENT", "Voqeani oldinga siljiting; oldingi sahnadan tabiiy sabab-oqibat bilan davom eting."],
      ["PAYOFF", "Hikoyaning eng muhim natijasi yoki hissiy cho‘qqisini ko‘rsating."],
      ["ENDING", "Esda qoladigan yakuniy kadr, tabiiy kamera to‘xtashi va kerak bo‘lsa yumshoq chaqiriq bilan tugating."]
    ];
    const durations = allocateDurations(totalSeconds, count);
    return Array.from({ length: clamp(count, 1, 20) }, (_, i) => ({
      title: beats[i % beats.length][0] + " — " + (i + 1),
      description: beats[i % beats.length][1] + " G‘oya bilan bog‘lang: " + String(idea || "").trim(),
      camera: ["Close-up, slow push-in", "Wide establishing shot, gentle pan", "Medium shot, smooth tracking", "Over-the-shoulder, controlled movement", "Close-up detail, subtle rack focus", "Wide final shot, slow pull-back"][i % 6],
      duration: durations[i]
    }));
  }
  function normalizeProject(data) {
    if (!data || typeof data !== "object" || !data.fields || typeof data.fields !== "object") {
      throw new Error("Bu Creator Studio loyiha fayli emas.");
    }
    const fields = {};
    const allowed = ["title","idea","platform","duration","scene-count","ratio","style","language","character","audio","extra","voice"];
    for (const key of allowed) fields[key] = typeof data.fields[key] === "string" ? data.fields[key].slice(0, 4000) : "";
    const scenes = Array.isArray(data.scenes) ? data.scenes.slice(0, 20).map((s, i) => ({
      title: String(s?.title || "Sahna " + (i + 1)).slice(0, 100),
      description: String(s?.description || "").slice(0, 1200),
      camera: String(s?.camera || "").slice(0, 240),
      duration: clamp(parseInt(s?.duration, 10), 1, 3600)
    })) : [];
    return { version: VERSION, fields, scenes };
  }
  function buildPrompt(project) {
    const p = normalizeProject(project);
    const f = p.fields;
    if (!f.idea.trim()) throw new Error("Avval video g‘oyasini yozing.");
    const scenes = p.scenes;
    if (!scenes.length) throw new Error("Kamida bitta sahna qo‘shing yoki storyboard yarating.");
    const total = scenes.reduce((sum, s) => sum + Number(s.duration || 0), 0);
    const scenePlan = scenes.map((s, i) => [
      "SCENE " + String(i + 1).padStart(2, "0") + " — " + s.title,
      "Duration: " + s.duration + " seconds",
      "Visual/action: " + s.description,
      "Camera: " + s.camera
    ].join("\n")).join("\n\n");
    return [
      "# PRODUCTION BRIEF",
      "Project: " + (f.title || "Untitled video"),
      "Format: " + (f.platform || "Short-form video") + " | " + (f.ratio || "9:16 vertical"),
      "Target duration: " + (f.duration || total) + " seconds | Planned scene total: " + total + " seconds",
      "Language: " + (f.language || "Uzbek"),
      "Visual direction: " + (f.style || "Cinematic realistic 3D animation"),
      "",
      "# CORE IDEA",
      f.idea,
      "",
      "# DIRECTOR'S INTENT",
      "Create one coherent, emotionally clear story. Every shot must advance the story or reveal useful information. Establish a strong opening, clear progression, satisfying payoff, and deliberate ending.",
      "",
      "# SHOT-BY-SHOT STORYBOARD",
      scenePlan,
      "",
      "# CONTINUITY LOCK",
      f.character || "Keep every recurring character, object, costume, scale, color, and identifying feature visually consistent across all shots.",
      "Maintain spatial geography, screen direction, lighting direction, weather, time of day, prop placement, and visual style between adjacent shots. Do not redesign established subjects.",
      "",
      "# CAMERA AND MOTION",
      "Use motivated, controlled camera movement. Keep anatomy, object physics, contact, shadows, and weight believable. Avoid jitter, flicker, morphing, duplicated subjects, sudden scale changes, random props, jump cuts without intent, and unreadable motion.",
      "",
      "# AUDIO",
      f.audio || "Use sound effects that match visible actions and a restrained soundtrack that supports the mood.",
      "",
      "# VOICE-OVER",
      f.voice || "No supplied voice-over. Do not invent spoken dialogue unless explicitly needed by the story.",
      "",
      "# ADDITIONAL DIRECTION",
      f.extra || "Use clean composition, readable silhouettes, intentional lighting, and a consistent color grade.",
      "",
      "# NEGATIVE CONSTRAINTS",
      "No watermarks, logos, accidental text, subtitles unless requested, unexplained characters, inconsistent wardrobe, visual glitches, or changes to the core story.",
      "",
      "# DELIVERY CHECKLIST",
      "1. Respect the requested aspect ratio and total duration.",
      "2. Preserve character and environment continuity between scenes.",
      "3. Make each scene's action readable at a glance.",
      "4. Keep transitions and pacing natural.",
      "5. Do not omit or add story beats beyond the supplied brief."
    ].join("\n");
  }
  function qualityChecks(project) {
    const p = normalizeProject(project), f = p.fields;
    const sceneTotal = p.scenes.reduce((sum, s) => sum + Number(s.duration || 0), 0);
    const targetDuration = Number(f.duration) || 0;
    const checks = [
      { label: "Sahna davomiyligi targetga mos", ok: p.scenes.length > 0 && sceneTotal === targetDuration, detail: "Hozirgi sahnalar: " + sceneTotal + " soniya. Maqsad: " + targetDuration + " soniya." },
      { label: "Asosiy g‘oya kiritilgan", ok: !!f.idea.trim(), detail: "G‘oya bo‘lmasa prompt yaratilmaydi." },
      { label: "Video nomi mavjud", ok: !!f.title.trim(), detail: "Loyihani boshqalardan ajratishga yordam beradi." },
      { label: "Sahnalar mavjud", ok: p.scenes.length > 0, detail: "Sahnalarni alohida tahrirlash mumkin." },
      { label: "Qahramon davomiyligi belgilangan", ok: !!f.character.trim(), detail: "Takrorlanuvchi qahramonlarda tashqi ko‘rinish bir xil qolishiga yordam beradi." },
      { label: "Ovoz yo‘nalishi belgilangan", ok: !!(f.audio.trim() || f.voice.trim()), detail: "Ovoz va musiqa bo‘yicha ko‘rsatma qo‘shing." },
      { label: "Qo‘shimcha rejissyorlik ko‘rsatmasi bor", ok: !!f.extra.trim(), detail: "Kamera, yorug‘lik yoki kayfiyatni aniqlashtiring." }
    ];
    return checks;
  }
  const api = { VERSION, allocateDurations, createScenes, normalizeProject, buildPrompt, qualityChecks };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof globalThis !== "undefined") globalThis.CreatorStudioCore = api;
})();