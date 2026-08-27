
(function(){
  const CONFIG_KEY = "loveSiteContentV2";
  const DB_NAME = "loveSiteMusicDB";
  const STORE_NAME = "songs";
  const SUBMISSIONS_KEY = "loveSiteSubmissionsV1";
  const MUSIC_STATE_KEY = "loveSiteMusicStateV1";
  const defaults = window.LOVE_SITE_DEFAULTS || {};

  function clone(obj){ return JSON.parse(JSON.stringify(obj)); }

  function mergeDeep(base, saved){
    if(Array.isArray(base)) return Array.isArray(saved) ? saved : clone(base);
    if(base && typeof base === "object"){
      const out = {};
      const keys = new Set([...Object.keys(base), ...Object.keys(saved || {})]);
      keys.forEach(k=>{
        if(base[k] && typeof base[k] === "object" && !Array.isArray(base[k])){
          out[k] = mergeDeep(base[k], saved ? saved[k] : undefined);
        } else {
          out[k] = saved && Object.prototype.hasOwnProperty.call(saved,k) ? saved[k] : clone(base[k]);
        }
      });
      return out;
    }
    return saved === undefined ? base : saved;
  }

  function loadConfig(){
    try{
      const raw = localStorage.getItem(CONFIG_KEY);
      return mergeDeep(defaults, raw ? JSON.parse(raw) : {});
    }catch(e){
      return clone(defaults);
    }
  }

  let config = loadConfig();

  function get(path, fallback=""){
    const parts = path.split(".");
    let cur = config;
    for(const p of parts){
      if(cur == null || !Object.prototype.hasOwnProperty.call(cur,p)) return fallback;
      cur = cur[p];
    }
    return cur == null ? fallback : cur;
  }

  function setText(el, value){
    if(!el) return;
    const text = String(value ?? "");
    el.textContent = text;
    el.style.display = text.trim() ? "" : "none";
  }


  function saveSubmission(text){
    const clean=String(text || "").trim();
    if(!clean) return;
    try{
      const list=JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || "[]");
      list.unshift({
        id:(crypto.randomUUID ? crypto.randomUUID() : Date.now()+"-"+Math.random()),
        text:clean,
        createdAt:new Date().toISOString()
      });
      localStorage.setItem(SUBMISSIONS_KEY,JSON.stringify(list.slice(0,500)));
    }catch(e){}
  }

  function applyBaseContent(){
    const file = (location.pathname.split("/").pop() || "love_home_20260826_v2.html").toLowerCase();

    if(file === "" || file === "index.html" || file === "love_home_20260826_v2.html"){
      setText(document.querySelector(".eyebrow"), get("index.eyebrow","หน้าแรก 💗"));
      setText(document.querySelector(".panel h1"), get("index.title","วันนี้เธอเก่งมากแล้วนะ"));
      const p = document.querySelector(".panel > p");
      if(p){
        setText(p, get("index.description",""));
        p.style.whiteSpace = "pre-line";
      }
      const ta = document.getElementById("loveMessage");
      if(ta) ta.placeholder = get("index.inputPlaceholder","");
      setText(document.getElementById("sendBtn"), get("index.sendButton","ส่งข้อความ 💌"));
      setText(document.querySelector("footer"), get("index.footer",""));
      renderExtraTexts(document.querySelector(".panel"), get("index.extraTexts",[]));

      window.sendLoveMessage = function(){
        const btn=document.getElementById("sendBtn");
        const note=document.getElementById("sendNote");
        const text=document.getElementById("loveMessage").value.trim();

        if(text){
          localStorage.setItem("loveMessage",text);
          saveSubmission(text);
        }else localStorage.removeItem("loveMessage");

        btn.disabled=true;
        btn.textContent=get("index.sendingButton","กำลังส่งความรู้สึก... 💗");
        note.textContent=get("index.sendingNote","หัวใจและดอกไม้กำลังลอยไปหาเธอ...");

        launchLoveBurst(()=>{ window.location.href="love_encouragement_20260826_v2.html"; });
      };
    }

    if(file === "love_encouragement_20260826_v2.html"){
      setText(document.querySelector("main h2"), get("encouragement.heading","หน้ากำลังใจ 💌"));
      setText(document.querySelector("#savedMessage strong"), get("encouragement.savedLabel","ข้อความจากใจ 💗"));
      setText(document.getElementById("message"), get("encouragement.defaultMessage",""));
      setText(document.getElementById("actionBtn"), get("encouragement.randomButton","สุ่มข้อความให้กำลังใจ 💗"));
      setText(document.querySelector("footer"), get("encouragement.footer",""));
      renderExtraTexts(document.querySelector(".message-box"), get("encouragement.extraTexts",[]));

      let localStage="random";
      window.handleAction = function(){
        const btn=document.getElementById("actionBtn");
        const note=document.getElementById("actionNote");

        if(localStage==="random"){
          const list = Array.isArray(config.randomMessages) && config.randomMessages.length
            ? config.randomMessages.filter(x=>String(x).trim())
            : defaults.randomMessages;
          const chosen = list[Math.floor(Math.random()*list.length)] || "";
          document.getElementById("message").textContent = "“"+chosen+"”";

          btn.disabled=true;
          btn.textContent=get("encouragement.sendingButton","กำลังส่งกำลังใจ... 💗🌷");
          note.textContent=get("encouragement.sendingNote","");

          launchLoveBurst(()=>{
            localStage="letter";
            btn.disabled=false;
            btn.textContent=get("encouragement.letterButton","มีจดหมายถึงเธอ 💌");
            note.textContent=get("encouragement.letterNote","");
          });
          return;
        }

        btn.disabled=true;
        btn.textContent=get("encouragement.openingButton","กำลังเปิดจดหมาย... 💗");
        note.textContent=get("encouragement.openingNote","");
        launchLoveBurst(()=>{ window.location.href="love_letter_20260826_v2.html"; });
      };
    }

    if(file === "love_memories_20260826_v2.html"){
      setText(document.querySelector("main h2"), get("memories.heading","หน้าความทรงจำ 📸"));
      const ph = document.querySelector(".placeholder");
      if(ph){
        setText(ph, get("memories.placeholder",""));
        ph.style.whiteSpace = "pre-line";
      }
      setText(document.querySelector("footer"), get("memories.footer",""));
      renderExtraTexts(document.querySelector(".memory-box"), get("memories.extraTexts",[]));
    }

    if(file === "love_letter_20260826_v2.html"){
      setText(document.querySelector("main h2"), get("letter.heading","จดหมายถึงเธอ 💗"));
      const letter = document.querySelector(".letter");
      if(letter){
        letter.innerHTML = "";
        const pieces = [
          {tag:"strong", value:get("letter.salutation","")},
          {tag:"p", value:get("letter.paragraph1","")},
          {tag:"p", value:get("letter.paragraph2","")},
          {tag:"strong", value:get("letter.highlight","")},
          {tag:"p", value:get("letter.paragraph3","")}
        ];
        pieces.forEach(item=>{
          const text=String(item.value??"").trim();
          if(!text) return;
          const el=document.createElement(item.tag);
          el.textContent=text;
          if(item.tag==="p") el.style.margin="0 0 18px";
          if(item.tag==="strong") el.style.display="block";
          letter.appendChild(el);
        });
        renderExtraTexts(letter, get("letter.extraTexts",[]));
      }
      setText(document.querySelector("footer"), get("letter.footer",""));
    }
  }

  function renderExtraTexts(container, items){
    if(!container || !Array.isArray(items) || !items.length) return;
    let host = container.querySelector(".extra-texts-runtime");
    if(!host){
      host=document.createElement("div");
      host.className="extra-texts-runtime";
      container.appendChild(host);
    }
    host.innerHTML="";
    items.forEach(item=>{
      const text=String((item && item.text) || "").trim();
      if(!text) return;
      const p=document.createElement("p");
      p.textContent=text;
      p.style.whiteSpace="pre-line";
      p.style.margin="18px 0 0";
      host.appendChild(p);
    });
  }

  function addUiStyles(){
    const style=document.createElement("style");
    style.textContent=`
      .gear-entry{
        position:fixed;right:18px;bottom:18px;z-index:900000;
        width:50px;height:50px;border-radius:50%;display:grid;place-items:center;
        text-decoration:none;font-size:26px;background:rgba(255,255,255,.94);
        border:1px solid rgba(255,255,255,.95);box-shadow:0 8px 24px rgba(90,45,65,.18);
        color:#563845;backdrop-filter:blur(10px)
      }
      .music-player{
        position:fixed;left:16px;bottom:16px;z-index:899999;
        display:none;align-items:center;gap:8px;max-width:min(420px,calc(100vw - 86px));
        padding:9px 11px;border-radius:18px;background:rgba(255,255,255,.94);
        box-shadow:0 8px 24px rgba(90,45,65,.15);backdrop-filter:blur(10px)
      }
      .music-player button{
        border:0;background:#ffe1eb;color:#8d3d5b;border-radius:999px;
        width:38px;height:38px;cursor:pointer;font-size:17px;flex:0 0 auto
      }
      .music-title{
        min-width:0;max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        font-size:13px;font-weight:700;color:#563845
      }
      .music-player input[type="range"]{width:82px}
      @media(max-width:600px){
        .music-player input[type="range"]{display:none}
        .music-title{max-width:135px}
      }
    `;
    document.head.appendChild(style);
  }

  function createGear(){
    if(document.querySelector(".gear-entry")) return;
    const a=document.createElement("a");
    a.className="gear-entry";
    a.href="love_settings_20260826_v2.html";
    a.setAttribute("aria-label","เปิดการตั้งค่า");
    a.title="การตั้งค่า";
    a.textContent="⚙️";
    document.body.appendChild(a);
  }

  function openDb(){
    return new Promise((resolve,reject)=>{
      if(!("indexedDB" in window)){ reject(new Error("IndexedDB unavailable")); return; }
      const req=indexedDB.open(DB_NAME,1);
      req.onupgradeneeded=()=>{
        const db=req.result;
        if(!db.objectStoreNames.contains(STORE_NAME)){
          const store=db.createObjectStore(STORE_NAME,{keyPath:"id"});
          store.createIndex("createdAt","createdAt");
        }
      };
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
  }

  async function getSong(id){
    if(!id) return null;
    const db=await openDb();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE_NAME,"readonly");
      const req=tx.objectStore(STORE_NAME).get(id);
      req.onsuccess=()=>resolve(req.result || null);
      req.onerror=()=>reject(req.error);
    });
  }

  async function createMusicPlayer(){
    const music = config.music || {};
    if(!music.activeSongId) return;

    let song;
    try{ song=await getSong(music.activeSongId); }catch(e){ return; }
    if(!song || !song.blob) return;

    const wrap=document.createElement("div");
    wrap.className="music-player";

    const btn=document.createElement("button");
    btn.type="button";
    btn.textContent="▶";
    btn.setAttribute("aria-label","เล่นหรือหยุดเพลง");

    const title=document.createElement("div");
    title.className="music-title";
    title.textContent=song.name || "เพลง";

    const vol=document.createElement("input");
    vol.type="range"; vol.min="0"; vol.max="1"; vol.step="0.05";
    vol.value=String(Math.max(0,Math.min(1,Number(music.volume ?? .55))));

    const audio=document.createElement("audio");
    const url=URL.createObjectURL(song.blob);
    audio.src=url;
    audio.loop=music.loop !== false;
    audio.volume=Number(vol.value);
    audio.preload="auto";
    audio.autoplay=true;

    let savedState=null;
    try{
      savedState=JSON.parse(localStorage.getItem(MUSIC_STATE_KEY) || "null");
    }catch(e){}

    function saveMusicState(){
      try{
        localStorage.setItem(MUSIC_STATE_KEY,JSON.stringify({
          songId:song.id,
          currentTime:Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
          playing:!audio.paused,
          updatedAt:Date.now()
        }));
      }catch(e){}
    }

    function restoreTime(){
      if(!savedState || savedState.songId!==song.id) return;
      const t=Number(savedState.currentTime);
      if(Number.isFinite(t) && t>0){
        try{
          const duration=Number(audio.duration);
          audio.currentTime=Number.isFinite(duration) && duration>0 ? Math.min(t,duration-.1) : t;
        }catch(e){}
      }
    }

    let unlockAttached=false;
    async function tryPlay(){
      try{
        await audio.play();
        btn.textContent="❚❚";
        title.textContent=song.name || "เพลง";
        detachUnlock();
        return true;
      }catch(e){
        btn.textContent="▶";
        title.textContent=(song.name || "เพลง")+" • แตะหน้าจอเพื่อเริ่มเพลง";
        attachUnlock();
        return false;
      }
    }

    async function unlockFromGesture(){
      await tryPlay();
    }

    function attachUnlock(){
      if(unlockAttached) return;
      unlockAttached=true;
      document.addEventListener("pointerdown",unlockFromGesture,{capture:true});
      document.addEventListener("keydown",unlockFromGesture,{capture:true});
    }

    function detachUnlock(){
      if(!unlockAttached) return;
      unlockAttached=false;
      document.removeEventListener("pointerdown",unlockFromGesture,{capture:true});
      document.removeEventListener("keydown",unlockFromGesture,{capture:true});
    }

    btn.addEventListener("click",async(e)=>{
      e.stopPropagation();
      if(audio.paused){
        await tryPlay();
      }else{
        audio.pause();
        btn.textContent="▶";
        saveMusicState();
      }
    });

    audio.addEventListener("loadedmetadata",()=>{
      restoreTime();
      tryPlay();
    },{once:true});

    audio.addEventListener("canplay",()=>{
      if(audio.paused) tryPlay();
    },{once:true});

    audio.addEventListener("play",()=>{
      btn.textContent="❚❚";
      title.textContent=song.name || "เพลง";
      saveMusicState();
    });
    audio.addEventListener("pause",()=>{
      btn.textContent="▶";
      saveMusicState();
    });
    audio.addEventListener("timeupdate",()=>{
      if(Math.floor(audio.currentTime)%2===0) saveMusicState();
    });
    vol.addEventListener("input",()=>{
      audio.volume=Number(vol.value);
    });

    // Save the exact point before changing page, then resume on the next page.
    window.addEventListener("pagehide",saveMusicState);
    window.addEventListener("beforeunload",()=>{
      saveMusicState();
      URL.revokeObjectURL(url);
    },{once:true});

    wrap.append(btn,title,vol,audio);
    document.body.appendChild(wrap);
    wrap.style.display="flex";

    // Always try to start the selected song when the website opens.
    // If the browser blocks audible autoplay, the first tap anywhere starts it.
    restoreTime();
    await tryPlay();
  }

  window.LoveSite = {
    get,
    reloadConfig(){ config=loadConfig(); return config; },
    getConfig(){ return clone(config); },
    randomMessage(){
      const list=(config.randomMessages || []).filter(x=>String(x).trim());
      return list[Math.floor(Math.random()*list.length)] || "";
    },
    CONFIG_KEY, DB_NAME, STORE_NAME
  };

  function init(){
    addUiStyles();
    applyBaseContent();
    createGear();
    createMusicPlayer();
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init);
  else init();
})();
