(() => {
"use strict";
const $ = (id) => document.getElementById(id);
const ids = ["title","idea","platform","duration","scene-count","ratio","style","language","character","audio","extra","voice"];
const KEY = "creator-studio-project-v1";
let scenes = [];
let lastPrompt = "";
const read = (id) => $(id).value.trim();
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function project() {
  return {version:1,fields:Object.fromEntries(ids.map(id=>[id,$(id).value])),scenes};
}
function save() {
  try {
    localStorage.setItem(KEY,JSON.stringify(project()));
    $("save-state").textContent = "● Saqlandi";
  } catch {
    $("save-state").textContent = "Saqlash imkoni yo‘q — eksport qiling";
  }
}
function restore() {
  try {
    const data=JSON.parse(localStorage.getItem(KEY)||"null");
    if(!data||data.version!==1||!data.fields)return;
    ids.forEach(id=>{if(typeof data.fields[id]==="string")$(id).value=data.fields[id]});
    scenes=Array.isArray(data.scenes)?data.scenes.slice(0,20):[];
    renderScenes();
  } catch { /* Ignore invalid local data. */ }
}
function makeScene(index,total) {
  const beats = [
    "HOOK: Open with the most visually interesting moment. Establish the subject and create curiosity.",
    "SETUP: Show the location, atmosphere, and the subject's immediate situation.",
    "ACTION: Show a clear physical action with believable movement and purposeful camera work.",
    "PROGRESS: Move the story forward. Show a visible change in the environment or situation.",
    "PAYOFF: Reveal the result or emotional highlight. Hold the key visual long enough to read.",
    "ENDING: Finish with a satisfying final image and a natural transition or gentle camera settle."
  ];
  return {title:"Sahna "+(index+1),description:beats[Math.min(index,beats.length-1)]+" Keep continuity with the previous shot.",camera:"Medium shot, smooth controlled movement",duration:Math.max(2,Math.floor(Number(read("duration"))/total))+"s"};
}
function renderScenes() {
  const root=$("scenes");
  if(!scenes.length){root.innerHTML='<p class="empty">Avval g‘oyangizni yozib, “To‘liq prompt yaratish” tugmasini bosing.</p>';return;}
  root.innerHTML=scenes.map((s,i)=>'<article class="scene"><span class="scene-index">'+String(i+1).padStart(2,"0")+'</span><div class="scene-fields"><input data-index="'+i+'" data-key="title" maxlength="100" aria-label="Sahna '+(i+1)+' nomi" value="'+escapeHTML(s.title)+'" placeholder="Sahna nomi"><textarea data-index="'+i+'" data-key="description" maxlength="700" aria-label="Sahna '+(i+1)+' tavsifi" placeholder="Nima sodir bo‘ladi?">'+escapeHTML(s.description)+'</textarea><input data-index="'+i+'" data-key="camera" maxlength="180" aria-label="Sahna '+(i+1)+' kamera yo‘nalishi" value="'+escapeHTML(s.camera)+'" placeholder="Kamera yo‘nalishi"></div><button class="remove" data-remove="'+i+'" type="button" aria-label="Sahnani o‘chirish">×</button></article>').join("");
}
function buildPrompt() {
  const idea=read("idea");
  if(!idea){$("status").textContent="Avval video g‘oyasini kiriting."; $("idea").focus();return;}
  const lang=read("language"),duration=read("duration"),ratio=read("ratio");
  const sceneText=scenes.map((s,i)=>"SCENE "+(i+1)+" — "+s.title+"\nDuration: "+s.duration+"\nAction: "+s.description+"\nCamera: "+s.camera).join("\n\n");
  const sections=[
    "Create a polished "+duration+"-second video for "+read("platform")+".",
    "LANGUAGE: "+lang+". Aspect ratio: "+ratio+".",
    "VISUAL STYLE: "+read("style")+".",
    "CORE IDEA:\n"+idea,
    "DIRECTING RULES:\n- Tell one coherent story with a clear beginning, development, and ending.\n- Use natural, physically believable movement and consistent proportions.\n- Keep camera movement intentional, smooth, and motivated.\n- Preserve lighting direction, color palette, character identity, wardrobe, and props between shots.\n- Avoid flicker, morphing, duplicate characters, random text, watermarks, and abrupt unexplained changes.\n- Use clean transitions and pacing appropriate for the total duration.",
    read("character")?"CHARACTER CONTINUITY:\n"+read("character"):"",
    "SHOT-BY-SHOT PLAN:\n"+sceneText,
    read("audio")?"AUDIO AND SOUND DESIGN:\n"+read("audio"):"",
    read("voice")?"VOICE-OVER SCRIPT (use exactly as supplied unless timing requires a pause):\n"+read("voice"):"",
    read("extra")?"ADDITIONAL CREATIVE DIRECTION:\n"+read("extra"):"",
    "FINAL QUALITY: Deliver a visually coherent, professionally directed video. Do not add unrequested characters, objects, captions, logos, or story events."
  ].filter(Boolean);
  lastPrompt=sections.join("\n\n");
  $("output").textContent=lastPrompt;
  $("status").textContent="Prompt tayyor. Nusxalashingiz yoki TXT qilib saqlashingiz mumkin.";
  save();
}
function download(name,content,type) {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
async function copy(text,status) {
  if(!text){$("status").textContent="Avval matn yarating.";return;}
  try{await navigator.clipboard.writeText(text);$("status").textContent=status+" nusxalandi.";}
  catch{$("status").textContent="Clipboard ruxsati yo‘q. Matnni belgilang va qo‘lda nusxalang.";}
}
$("generate").addEventListener("click",()=>{
  const count=Number(read("scene-count"));
  scenes=Array.from({length:count},(_,i)=>scenes[i]||makeScene(i,count));
  scenes=scenes.slice(0,count);
  scenes.forEach(s=>{if(!s.duration)s.duration=Math.max(2,Math.floor(Number(read("duration"))/count))+"s";});
  renderScenes();buildPrompt();
});
$("add-scene").addEventListener("click",()=>{
  if(scenes.length>=20){$("status").textContent="Bitta loyihada 20 tagacha sahna bo‘lishi mumkin.";return;}
  scenes.push(makeScene(scenes.length,Math.max(1,scenes.length+1)));renderScenes();save();
});
$("scenes").addEventListener("input",e=>{
  const el=e.target;if(!el.matches("[data-index][data-key]"))return;
  const i=Number(el.dataset.index),key=el.dataset.key;
  if(scenes[i]&&["title","description","camera"].includes(key)){scenes[i][key]=el.value;save();}
});
$("scenes").addEventListener("click",e=>{
  const btn=e.target.closest("[data-remove]");if(!btn)return;
  scenes.splice(Number(btn.dataset.remove),1);renderScenes();save();
});
$("copy").addEventListener("click",()=>copy(lastPrompt||$("output").textContent,"Prompt"));
$("copy-voice").addEventListener("click",()=>copy(read("voice"),"Ovoz matni"));
$("download-txt").addEventListener("click",()=>{const text=lastPrompt||$("output").textContent;if(!lastPrompt){$("status").textContent="Avval prompt yarating.";return;}download("creator-studio-prompt.txt",text,"text/plain;charset=utf-8");});
$("download-voice").addEventListener("click",()=>{if(!read("voice")){$("status").textContent="Ovoz matni bo‘sh.";return;}download("voice-over.txt",read("voice"),"text/plain;charset=utf-8");});
$("export-json").addEventListener("click",()=>download("creator-studio-project.json",JSON.stringify(project(),null,2),"application/json;charset=utf-8"));
$("reset").addEventListener("click",()=>{
  if(!confirm("Barcha maydonlar va saqlangan sahnalarni tozalaysizmi?"))return;
  localStorage.removeItem(KEY);ids.forEach(id=>{if(id==="title")$(id).value="Mening yangi videom";else if(["platform","duration","scene-count","ratio","style","language"].includes(id))$(id).selectedIndex=0;else $(id).value="";});
  scenes=[];lastPrompt="";$("output").textContent="G‘oyangizni kiriting va prompt yarating. Sizga sahnalar bo‘yicha aniq ko‘rsatmalar tayyorlanadi.";$("status").textContent="Loyiha tozalandi.";renderScenes();save();
});
ids.forEach(id=>$(id).addEventListener("input",save));
ids.forEach(id=>$(id).addEventListener("change",save));
restore();
})();