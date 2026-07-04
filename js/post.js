let CURRENT_POST_ID = null;
let CURRENT_ANCHOR = null;

document.addEventListener("DOMContentLoaded", () => {
  initStarfield();
  agInit();

  const params = new URLSearchParams(location.search);
  CURRENT_POST_ID = params.get("id") || agState().posts[0].id;

  renderArticle();
  renderSidebar();
  renderComments();
  renderOrbit();
  wireCompose();
  wireViewToggle();
});

function renderArticle(){
  const post = agGetPost(CURRENT_POST_ID);
  if(!post){
    document.querySelector(".shell").innerHTML = `<div class="empty-state"><div class="eb-icon">✦</div><h3>This post drifted out of range.</h3><p><a href="index.html">Back to the field</a></p></div>`;
    return;
  }
  document.title = post.title + " — AntiGravity";
  document.getElementById("articleKicker").textContent = post.kicker;
  document.getElementById("articleTitle").textContent = post.title;
  document.getElementById("articleAuthor").textContent = post.author;
  document.getElementById("articleMeta").textContent = `${post.date} · ${post.readMins} min read`;

  const body = document.getElementById("articleBody");
  body.innerHTML = "";
  post.paragraphs.forEach((text, idx)=>{
    const p = document.createElement("p");
    p.textContent = text;
    p.dataset.anchor = idx;
    const hasComments = agGetComments(post.id).some(c=>c.anchor === idx);
    p.innerHTML = `${escapeHtml(text)}<span class="anchor-dot ${hasComments?"has-comments":""}" title="Attach a comment here">＋</span>`;
    p.querySelector(".anchor-dot").addEventListener("click", (e)=>{
      e.stopPropagation();
      CURRENT_ANCHOR = idx;
      document.getElementById("commentTextarea").focus();
      document.getElementById("anchorIndicator").style.display = "inline-block";
      document.getElementById("anchorIndicator").textContent = `Replying to paragraph ${idx+1}`;
      document.getElementById("commentTextarea").scrollIntoView({behavior:"smooth", block:"center"});
    });
    body.appendChild(p);
  });
}

function renderSidebar(){
  const state = agState();
  const post = agGetPost(CURRENT_POST_ID);
  if(!post) return;
  const gravity = computeGravity(post, state.comments);
  const tier = tierFromScore(gravity);
  document.getElementById("gravityScore").textContent = gravity;
  document.getElementById("gravityRing").style.background = ringColor(tier);
  document.getElementById("gravityRing").style.color = ringTextColor(tier);
  document.getElementById("gravityTierLabel").innerHTML = `<span class="tier-badge ${tier}">${tier}</span> weight, from ${ (state.comments[post.id]||[]).length } comment${(state.comments[post.id]||[]).length===1?"":"s"}`;
}

function renderComments(){
  const post = agGetPost(CURRENT_POST_ID);
  if(!post) return;
  const list = agGetComments(post.id).slice().sort((a,b)=> (b.badges.insight) - (a.badges.insight));
  const wrap = document.getElementById("commentList");
  wrap.innerHTML = "";
  if(list.length === 0){
    wrap.innerHTML = `<div class="empty-state"><div class="eb-icon">○</div><h3>No orbit yet</h3><p>Be the first comment attached to this piece.</p></div>`;
    return;
  }
  list.forEach(c=>{
    const el = document.createElement("div");
    el.className = "comment";
    el.innerHTML = `
      ${c.anchor !== null && c.anchor !== undefined ? `<span class="anchor-tag">¶ ${c.anchor+1}</span>` : ""}
      <div class="c-head">
        <div class="c-author"><span class="avatar" style="width:18px;height:18px"></span>${escapeHtml(c.author)} <span class="tier-badge ${c.tier}" style="margin-left:6px">${c.tier}</span></div>
        <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-faint)">${c.time} ago</span>
      </div>
      <p class="c-body">${escapeHtml(c.body)}</p>
      <div class="c-foot">
        <button class="badge-btn ${c._awarded?"active":""}" data-cid="${c.id}">✦ insight (${c.badges.insight})</button>
      </div>
    `;
    el.querySelector(".badge-btn").addEventListener("click", ()=>{
      agToggleInsight(CURRENT_POST_ID, c.id);
      renderComments();
      renderOrbit();
      renderSidebar();
    });
    wrap.appendChild(el);
  });
}

function renderOrbit(){
  const post = agGetPost(CURRENT_POST_ID);
  if(!post) return;
  const list = agGetComments(post.id);
  const orbitWrap = document.getElementById("orbitWrap");
  orbitWrap.innerHTML = `<div class="orbit-ring" style="width:100%;height:100%;"></div>
    <div class="orbit-sun">${post.paragraphs.length}¶</div>`;

  const radius = 130;
  list.forEach((c, i) => {
    const angle = (i / Math.max(list.length,1)) * Math.PI * 2;
    const x = 50 + (radius/320*100) * Math.cos(angle);
    const y = 50 + (radius/320*100) * Math.sin(angle);
    const dot = document.createElement("div");
    dot.className = `orbit-dot ${c.badges.insight >= 5 ? "big" : ""}`;
    dot.style.left = `${x}%`;
    dot.style.top = `${y}%`;
    dot.title = `${c.author}: ${c.body.slice(0,60)}...`;
    dot.addEventListener("click", ()=>{
      document.querySelectorAll(".comment").forEach(el=>el.style.background="");
      const idx = list.indexOf(c);
      document.querySelectorAll(".comment")[idx]?.scrollIntoView({behavior:"smooth", block:"center"});
    });
    orbitWrap.appendChild(dot);
  });
}

function wireViewToggle(){
  document.querySelectorAll(".view-toggle button").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      document.querySelectorAll(".view-toggle button").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.view;
      document.getElementById("orbitPanel").style.display = mode === "orbit" ? "block" : "none";
    });
  });
}

function wireCompose(){
  const textarea = document.getElementById("commentTextarea");
  const bar = document.getElementById("thoughtBarFill");
  const label = document.getElementById("thoughtLabel");
  const submitBtn = document.getElementById("submitComment");

  textarea.addEventListener("input", ()=>{
    const { score, tier } = scoreThoughtfulness(textarea.value);
    bar.style.width = `${score}%`;
    label.textContent = textarea.value.trim() ? `${score} · reads as ${tier}` : "thoughtfulness";
    submitBtn.disabled = textarea.value.trim().length === 0;
  });

  submitBtn.addEventListener("click", ()=>{
    const val = textarea.value.trim();
    if(!val) return;
    const { tier } = scoreThoughtfulness(val);
    agAddComment(CURRENT_POST_ID, {
      id: "c" + Date.now(),
      author: "You",
      tier,
      anchor: CURRENT_ANCHOR,
      body: val,
      badges: { insight: 0 },
      time: "just now"
    });
    textarea.value = "";
    bar.style.width = "0%";
    label.textContent = "thoughtfulness";
    CURRENT_ANCHOR = null;
    document.getElementById("anchorIndicator").style.display = "none";
    submitBtn.disabled = true;
    renderComments();
    renderOrbit();
    renderSidebar();
    renderArticle();
  });
}
