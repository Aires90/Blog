document.addEventListener("DOMContentLoaded", () => {
  initStarfield();
  agInit();
  renderFeed("gravity");

  document.querySelectorAll(".sort-btn").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      document.querySelectorAll(".sort-btn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      renderFeed(btn.dataset.sort);
    });
  });
});

function renderFeed(sortMode){
  const state = agState();
  const posts = state.posts.map(p=>{
    const gravity = computeGravity(p, state.comments);
    const commentCount = (state.comments[p.id]||[]).length;
    const insightTotal = (state.comments[p.id]||[]).reduce((s,c)=>s+(c.badges?.insight||0),0);
    return { ...p, gravity, commentCount, insightTotal };
  });

  let sorted = [...posts];
  if(sortMode === "gravity") sorted.sort((a,b)=> b.gravity - a.gravity);
  else if(sortMode === "new") sorted.sort((a,b)=> new Date(b.date) - new Date(a.date));
  else if(sortMode === "discussed") sorted.sort((a,b)=> b.commentCount - a.commentCount);

  const field = document.getElementById("gravityField");
  field.innerHTML = "";

  sorted.forEach((p, i) => {
    const tier = tierFromScore(p.gravity);
    const isTop = i === 0;
    const card = document.createElement("a");
    card.href = `post.html?id=${p.id}`;
    card.className = `gcard ${isTop ? "span-2" : ""}`;
    const bobAmp = -6 - Math.round(Math.random()*10);
    const bobDur = 6 + Math.random()*4;
    const bobDelay = Math.random()*2;
    card.style.setProperty("--bob-amp", `${bobAmp}px`);
    card.style.setProperty("--bob-dur", `${bobDur.toFixed(2)}s`);
    card.style.setProperty("--bob-delay", `${bobDelay.toFixed(2)}s`);

    card.innerHTML = `
      <div class="meta-row">
        <span class="kicker">${escapeHtml(p.kicker)}</span>
        <div class="glow-ring" style="background:${ringColor(tier)};color:${ringTextColor(tier)}">${p.gravity}</div>
      </div>
      <h3 style="font-size:${isTop ? "26px" : "19px"}">${escapeHtml(p.title)}</h3>
      <p class="excerpt">${escapeHtml(p.excerpt)}</p>
      <div class="footer-row">
        <div class="author">
          <span class="avatar"></span>
          <span>${escapeHtml(p.author)}</span>
        </div>
        <div class="stats">
          <span>${p.readMins}m read</span>
          <span>${p.commentCount} orbit${p.commentCount===1?"":"s"}</span>
          <span class="tier-badge ${tier}">${tier}</span>
        </div>
      </div>
    `;
    field.appendChild(card);
  });
}


