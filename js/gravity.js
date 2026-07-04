/* =========================================================
   Thoughtfulness scoring — a transparent heuristic standing
   in for the "AI-powered analysis" in the brief. No API call,
   no key required; runs instantly, client-side, and the logic
   is visible instead of a black box.

   Signals used (all legible, all gameable-on-purpose so it
   never feels like a locked oracle):
   - length (substance takes some words, but more isn't linearly better)
   - sentence count / avg sentence length (structure over a single run-on)
   - lexical variety (unique words / total words)
   - specificity markers (numbers, proper-noun-ish capitalized words)
   - engagement markers (a question invites reply; ALL CAPS or excess
     punctuation reads as reaction, not reflection)
   ========================================================= */

function scoreThoughtfulness(text){
  const trimmed = (text||"").trim();
  if(!trimmed) return { score:0, tier:"bronze", detail:{} };

  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentences = trimmed.split(/[.!?]+/).map(s=>s.trim()).filter(Boolean);
  const sentenceCount = Math.max(sentences.length, 1);
  const avgSentenceLen = wordCount / sentenceCount;

  const unique = new Set(words.map(w=>w.toLowerCase().replace(/[^a-z0-9']/g,"")));
  const lexicalVariety = unique.size / Math.max(wordCount,1);

  const numberHits = (trimmed.match(/\b\d+\b/g)||[]).length;
  const properNounHits = (trimmed.match(/\b[A-Z][a-z]{2,}\b/g)||[]).length;

  const excessPunct = (trimmed.match(/[!?]{2,}/g)||[]).length;
  const shoutRatio = words.filter(w=>w.length>2 && w===w.toUpperCase()).length / Math.max(wordCount,1);

  let lengthScore = Math.min(wordCount / 45, 1) * 34;           // up to 34pts, saturates ~45 words
  let structureScore = Math.min(sentenceCount / 3, 1) * 18
                        * (avgSentenceLen > 6 ? 1 : 0.6);        // up to 18pts
  let varietyScore = Math.min(lexicalVariety * 1.6, 1) * 22;     // up to 22pts
  let specificityScore = Math.min((numberHits + properNounHits) / 3, 1) * 20; // up to 20pts
  let reactionPenalty = (excessPunct * 6) + (shoutRatio * 30);
  let baseline = wordCount > 0 ? 6 : 0;

  let score = baseline + lengthScore + structureScore + varietyScore + specificityScore - reactionPenalty;
  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score,
    tier: tierFromScore(score),
    detail: { wordCount, sentenceCount, lexicalVariety: +lexicalVariety.toFixed(2), numberHits, properNounHits }
  };
}

function timeAgo(dateStr){
  return dateStr;
}

function escapeHtml(str){
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function ringColor(tier){
  return {
    bronze: "rgba(197,138,82,0.16)",
    silver: "rgba(185,191,214,0.14)",
    gold: "rgba(231,183,95,0.18)",
    platinum: "rgba(201,182,255,0.18)"
  }[tier];
}
function ringTextColor(tier){
  return {
    bronze: "#c58a52",
    silver: "#b9bfd6",
    gold: "#E7B75F",
    platinum: "#c9b6ff"
  }[tier];
}

function initStarfield(){
  if(document.querySelector(".starfield")) return;
  const sf = document.createElement("div");
  sf.className = "starfield";
  document.body.prepend(sf);
}
