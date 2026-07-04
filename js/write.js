const DRAFT_KEY = "draft_main";

document.addEventListener("DOMContentLoaded", () => {
  initStarfield();
  agInit();

  const titleInput = document.getElementById("titleInput");
  const bodyInput = document.getElementById("bodyInput");
  const zerogSwitch = document.getElementById("zerogSwitch");
  const exitBtn = document.getElementById("exitZerog");
  const wordCountEl = document.getElementById("wordCount");
  const readTimeEl = document.getElementById("readTime");
  const saveStateEl = document.getElementById("saveState");
  const scoreEl = document.getElementById("draftScore");
  const tierFillsEl = document.querySelectorAll(".tier-strip .seg .fill");
  const publishBtn = document.getElementById("publishBtn");

  const existing = agGetDraft(DRAFT_KEY);
  if(existing){
    titleInput.value = existing.title || "";
    bodyInput.value = existing.body || "";
  }
  updateStats();

  let saveTimeout;
  function scheduleSave(){
    saveStateEl.textContent = "saving…";
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(()=>{
      agSaveDraft(DRAFT_KEY, { title: titleInput.value, body: bodyInput.value });
      saveStateEl.textContent = "saved";
    }, 400);
  }

  function updateStats(){
    const words = bodyInput.value.trim().split(/\s+/).filter(Boolean);
    const wc = words.length;
    wordCountEl.textContent = `${wc} words`;
    readTimeEl.textContent = `${Math.max(1, Math.round(wc/220))} min read`;

    const { score } = scoreThoughtfulness(bodyInput.value);
    scoreEl.textContent = score;
    const tier = tierFromScore(score);
    const order = ["bronze","silver","gold","platinum"];
    const tierIdx = order.indexOf(tier);
    tierFillsEl.forEach((fill, i)=>{
      fill.style.width = i <= tierIdx ? "100%" : "0%";
    });
    publishBtn.disabled = wc < 5 || titleInput.value.trim().length === 0;
  }

  titleInput.addEventListener("input", ()=>{ updateStats(); scheduleSave(); });
  bodyInput.addEventListener("input", ()=>{ updateStats(); scheduleSave(); });

  zerogSwitch.addEventListener("click", ()=>{
    const on = document.body.classList.toggle("zerog");
    zerogSwitch.classList.toggle("on", on);
    if(on) bodyInput.focus();
  });
  exitBtn.addEventListener("click", ()=>{
    document.body.classList.remove("zerog");
    zerogSwitch.classList.remove("on");
  });

  document.addEventListener("keydown", (e)=>{
    if(e.key === "Escape" && document.body.classList.contains("zerog")){
      document.body.classList.remove("zerog");
      zerogSwitch.classList.remove("on");
    }
  });

  publishBtn.addEventListener("click", ()=>{
    const state = agState();
    const id = "p" + Date.now();
    const paragraphs = bodyInput.value.split(/\n+/).map(s=>s.trim()).filter(Boolean);
    const newPost = {
      id,
      title: titleInput.value.trim(),
      kicker: "new",
      author: "You",
      date: new Date().toISOString().slice(0,10),
      readMins: Math.max(1, Math.round(bodyInput.value.trim().split(/\s+/).length/220)),
      excerpt: paragraphs[0]?.slice(0,140) || "",
      paragraphs: paragraphs.length ? paragraphs : [bodyInput.value.trim()]
    };
    state.posts.unshift(newPost);
    state.comments[id] = [];
    agSave(state);
    agSaveDraft(DRAFT_KEY, { title: "", body: "" });
    location.href = `post.html?id=${id}`;
  });
});
