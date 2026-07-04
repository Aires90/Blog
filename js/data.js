/* =========================================================
   ANTIGRAVITY — data layer
   Everything lives in localStorage. There is no server:
   this file seeds mock posts/comments once, then every page
   reads/writes through the small API below. Swap this file
   for real fetch() calls later without touching the UI code.
   ========================================================= */

const AG_KEY = "antigravity_v1";

const SEED_POSTS = [
  {
    id: "p1",
    title: "Why most writing advice optimizes for the wrong reader",
    kicker: "craft",
    author: "Reema Kohli",
    date: "2026-06-02",
    readMins: 6,
    excerpt: "Most style guides are written for the reader who's already decided to read you. The one you actually need to convince never opens the piece.",
    paragraphs: [
      "Most style guides are written for the reader who's already decided to read you. Tighten your sentences, cut your adverbs, front-load your thesis — good advice, all of it, for someone who has already committed to finishing the page.",
      "But the reader who determines whether your piece succeeds is the one deciding, mid-scroll, whether to keep going at all. That reader isn't grading your prose. They're asking one question, over and over, every few seconds: is this still worth my attention.",
      "So the real craft skill isn't sentence-level tightness. It's pacing the reveal of value so that question keeps getting answered yes. A slightly clumsy sentence that pays off immediately will outperform an elegant one that makes the reader wait.",
      "This is why so much 'well-written' work underperforms, and so much 'sloppy' work spreads. Elegance is a reward for readers who stayed. Momentum is what makes them stay in the first place.",
      "If you want a practical test: read your first three sentences as if you were mildly annoyed and looking for a reason to leave. Most drafts fail that test long before they fail any style guide."
    ]
  },
  {
    id: "p2",
    title: "The comment section was never the problem — the sort order was",
    kicker: "product",
    author: "Danilo Ferra",
    date: "2026-06-09",
    readMins: 8,
    excerpt: "Every platform that 'ruined' its comments made the same mistake first: it optimized the default sort for speed of reaction, not durability of insight.",
    paragraphs: [
      "Every platform that 'ruined' its comments made the same mistake first: it optimized the default sort for speed of reaction, not durability of insight. Newest-first rewards whoever types fastest. Most-liked rewards whoever confirms the crowd's priors fastest.",
      "Neither sort has any mechanism for recognizing a comment that took five minutes to write and is worth five minutes to read. So those comments sink, the fast ones rise, and the platform concludes — wrongly — that its users only want fast comments.",
      "The fix isn't moderation. It's measurement. If you can score a comment's likely value before it's had time to accumulate votes, you can surface it while it's still relevant to the conversation, not three days later in a 'best of' recap nobody opens.",
      "That's a genuinely hard problem, and it's the one worth spending engineering effort on — not because thoughtful comments are rare, but because the current sort makes them invisible even when they're common."
    ]
  },
  {
    id: "p3",
    title: "I tracked my own reading speed for a year. Here's what changed.",
    kicker: "personal",
    author: "Wren Alcott",
    date: "2026-06-14",
    readMins: 5,
    excerpt: "My reading speed varies by almost 3x depending on subject and time of day — and every 'X min read' estimate I've ever seen has been useless because of it.",
    paragraphs: [
      "My reading speed varies by almost 3x depending on subject and time of day — and every 'X min read' estimate I've ever seen has been useless because of it. A 12-minute technical piece at 9am might take me 25 minutes at 9pm.",
      "So I started timing myself, deliberately, across a year of reading. The biggest driver wasn't tiredness. It was unfamiliar vocabulary density — pieces with a lot of domain jargon slowed me down far more than long sentences did.",
      "The second biggest driver was formatting. Dense paragraphs without any visual rest stops made me reread lines I'd already read, which no word-count estimate accounts for at all.",
      "What I actually want from a reading-time estimate isn't a global average. It's a number calibrated to me, for this kind of piece, updated as it learns. Anything else is decoration."
    ]
  },
  {
    id: "p4",
    title: "Attribution doesn't need a blockchain. It needs a timestamp anyone can check.",
    kicker: "systems",
    author: "Priyesh Nair",
    date: "2026-06-18",
    readMins: 7,
    excerpt: "Most 'blockchain for attribution' pitches quietly need only one property from the chain: a timestamp nobody can retroactively edit. You can get that far more cheaply.",
    paragraphs: [
      "Most 'blockchain for attribution' pitches quietly need only one property from the chain: a timestamp nobody can retroactively edit. Once you notice that, most of the pitch stops being about blockchain at all.",
      "A hash of your draft, published somewhere append-only and independently mirrored, gives you the same proof: this exact text existed at this exact time, and here is cryptographic evidence nobody altered it afterward.",
      "The genuinely hard part was never the cryptography. It's the social layer — getting readers, courts, and platforms to agree that a given proof method counts as evidence. That's a governance problem, and it doesn't get easier by adding a token."
    ]
  },
  {
    id: "p5",
    title: "Patronage pods: what happens when readers fund a group, not a person",
    kicker: "monetization",
    author: "Iris Bellweather",
    date: "2026-06-21",
    readMins: 6,
    excerpt: "Funding a pod instead of an individual changes writers' incentives in a way that's easy to underestimate: it makes collaboration profitable instead of competitive.",
    paragraphs: [
      "Funding a pod instead of an individual changes writers' incentives in a way that's easy to underestimate: it makes collaboration profitable instead of competitive. Two writers sharing an audience usually compete for the same limited attention.",
      "Put them in a pod with shared revenue, and a reader who arrived for one now has a direct financial reason to be introduced to the other. Cross-promotion stops being a favor and becomes basic self-interest.",
      "The failure mode is free-riding — one writer coasting on a pod's collective reputation. The pods that work seem to solve this the boring way: small pods, high trust, and visible individual contribution stats that everyone can see."
    ]
  },
  {
    id: "p6",
    title: "A knowledge graph is only useful if it admits what it doesn't know",
    kicker: "ai",
    author: "Tomas Reyes",
    date: "2026-06-25",
    readMins: 9,
    excerpt: "Every 'related articles' feature I've used confidently links things that aren't actually related, and confident wrongness is worse than an honest 'no strong match.'",
    paragraphs: [
      "Every 'related articles' feature I've used confidently links things that aren't actually related, and confident wrongness is worse than an honest 'no strong match.' A bad recommendation doesn't just waste a click — it teaches the reader to stop trusting the feature at all.",
      "Semantic similarity is a real signal, but it saturates fast. Past a point, two pieces just share vocabulary, not an argument. The graph needs a way to say 'these use similar words but make different claims' instead of merging them into one cluster.",
      "The systems that earn trust here are the ones willing to show nothing rather than show something weak. An empty 'no related reading yet' is a better experience than three tenuous links dressed up as insight."
    ]
  }
];

function seedComments(){
  return {
    p1: [
      { id:"c1", author:"Mikael Sorby", tier:"gold", anchor:1, body:"This matches what I've seen editing longform: readers don't abandon pieces because the prose is weak, they abandon them because nothing has happened yet. Pace the first payoff earlier than feels natural.", badges:{insight:4}, time:"2h" },
      { id:"c2", author:"Ada Ferreira", tier:"platinum", anchor:2, body:"Worth separating 'momentum' from 'clickbait pacing' though — you can front-load value without resorting to withholding the point. The two get conflated a lot.", badges:{insight:9}, time:"5h" },
      { id:"c3", author:"jrs_writes", tier:"bronze", anchor:null, body:"honestly needed this today lol", badges:{insight:0}, time:"1d" }
    ],
    p2: [
      { id:"c4", author:"Halle Msimang", tier:"silver", anchor:2, body:"The 'score before votes accumulate' framing is the key insight here. Every ranking system I've built runs into exactly this cold-start problem.", badges:{insight:5}, time:"3h" },
      { id:"c5", author:"Owen Petrakis", tier:"gold", anchor:0, body:"Curious whether 'newest first' is actually worse than 'most-liked', or just differently bad. Feels like newest-first at least doesn't create a rich-get-richer loop.", badges:{insight:3}, time:"7h" }
    ],
    p3: [
      { id:"c6", author:"Nadia Kessler", tier:"silver", anchor:1, body:"Vocabulary density tracks with my own experience almost exactly — technical pieces in an unfamiliar subfield take me twice as long even at the same word count.", badges:{insight:2}, time:"4h" }
    ],
    p4: [
      { id:"c7", author:"Sten Vaage", tier:"platinum", anchor:1, body:"This is the argument I wish more 'Web3 for X' pitches had to survive. Name the actual cryptographic property you need, then ask if a chain is the cheapest way to get it. Usually it isn't.", badges:{insight:11}, time:"6h" },
      { id:"c8", author:"unlisted", tier:"bronze", anchor:null, body:"ok but chains ARE the social layer for some use cases", badges:{insight:1}, time:"10h" }
    ],
    p5: [],
    p6: [
      { id:"c9", author:"Priya Ondo", tier:"gold", anchor:2, body:"'Show nothing rather than show something weak' should be printed above every recommendation team's standup. Confidently wrong erodes trust faster than any outage.", badges:{insight:6}, time:"1h" }
    ]
  };
}

function computeGravity(post, comments){
  // Weighted quality signal, not raw engagement.
  const list = comments[post.id] || [];
  const insightSum = list.reduce((s,c)=> s + (c.badges?.insight||0), 0);
  const avgTierWeight = list.length
    ? list.reduce((s,c)=> s + tierWeight(c.tier), 0) / list.length
    : 0;
  const depthBonus = Math.min(post.paragraphs.length, 6) * 1.5;
  const raw = insightSum * 2.2 + avgTierWeight * 8 + depthBonus;
  return Math.round(Math.min(100, raw));
}
function tierWeight(t){
  return { bronze:1, silver:2, gold:3.2, platinum:5 }[t] || 1;
}
function tierFromScore(score){
  if(score >= 80) return "platinum";
  if(score >= 55) return "gold";
  if(score >= 30) return "silver";
  return "bronze";
}

function agInit(){
  if(!localStorage.getItem(AG_KEY)){
    const state = { posts: SEED_POSTS, comments: seedComments(), drafts: {} };
    localStorage.setItem(AG_KEY, JSON.stringify(state));
  }
}
function agState(){
  agInit();
  return JSON.parse(localStorage.getItem(AG_KEY));
}
function agSave(state){
  localStorage.setItem(AG_KEY, JSON.stringify(state));
}
function agGetPost(id){
  return agState().posts.find(p=>p.id===id);
}
function agGetComments(postId){
  return agState().comments[postId] || [];
}
function agAddComment(postId, comment){
  const state = agState();
  if(!state.comments[postId]) state.comments[postId] = [];
  state.comments[postId].push(comment);
  agSave(state);
}
function agToggleInsight(postId, commentId){
  const state = agState();
  const c = (state.comments[postId]||[]).find(c=>c.id===commentId);
  if(!c) return;
  c._awarded = !c._awarded;
  c.badges.insight += c._awarded ? 1 : -1;
  agSave(state);
}
function agSaveDraft(key, data){
  const state = agState();
  state.drafts[key] = data;
  agSave(state);
}
function agGetDraft(key){
  return agState().drafts[key];
}
function agResetAll(){
  localStorage.removeItem(AG_KEY);
  agInit();
}
