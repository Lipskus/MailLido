import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
const overrides = {
  22: [16, 0],
  23: [16, 1],
  24: [16, 2],
  51: [16, 3],
  20: [17, 0],
  21: [17, 1],
  47: [17, 2],
  48: [17, 3],
};
const views = JSON.parse(readFileSync("evidence/views.json", "utf8"));
const register=readFileSync("REVIEW.md","utf8").split("\n")
if(views.length!==60||new Set(views.map(v=>v.r)).size!==60)throw Error("Incomplete browser evidence")
const manifest=[]
let html =
  '<!doctype html><html lang="en"><meta charset="utf-8"><title>MailLido · Visual review</title><style>body{font:16px system-ui;margin:1em;background:#f2f6f3;color:#123}article{display:grid;grid-template-columns:1fr 1fr;gap:1em}section{aspect-ratio:836/470;overflow:hidden}img{width:100%}section img{width:200%}a{color:#065943}h2{position:sticky;top:0;background:#f2f6f3;padding:.5em 0;z-index:1}article>a{display:block;text-align:center}body.overlay article{display:grid;grid-template-columns:1fr;gap:0}body.overlay article>*{grid-area:1/1}body.overlay article>a{opacity:var(--opacity,.5)}body.overlay section{align-self:start}aside{position:sticky;top:0;background:white;z-index:2;padding:8px}h2{top:44px}</style><h1>Design (left) and Chromium (right)</h1><p>Review only. Select a capture to see full resolution. Tall pages include their entire scroll range. Open 390 px to inspect each mobile capture.</p><aside><label><input type="checkbox" onchange="document.body.classList.toggle(&quot;overlay&quot;,this.checked)"> Overlay at matching width</label> <label>Browser opacity <input type="range" min="0" max="100" value="50" oninput="document.body.style.setProperty(&quot;--opacity&quot;,this.value/100)"></label> · <a href="manifest.json">Manifest</a></aside>';
for (const { id, r, a } of views) {
  const [n, q] = overrides[+id] ?? [Math.ceil(+id / 4), (+id - 1) % 4];
  const ref = String(n).padStart(2, "0") + ".png";
  const quadrant=["TL","TR","BL","BR"][q]
  const row=register.find(line=>line.startsWith("| "+id+" | /"+r+" |"))
  if(!row?.includes(ref.slice(0,2)+" · "+quadrant)) throw Error("Reference mismatch: "+r)
  const {commit,b,layouts}=views[Number(id)-1]
  manifest.push({id,route:"/"+r,commit,reference:ref,quadrant,review:row.split("|")[4].trim(),fixture:"src/data.ts#initial",primary:id+".png",mobile:"phone-"+id+".png",viewports:[a,b,...layouts],controlCount:a.actions})
  copyFileSync("../../docs/design/generator/" + ref, "evidence/art-" + ref);
  html +=
    '<h2 id="view' +
    id +
    '">' +
    id +
    " · " +
    r +
    ' · <a href="phone-' +
    id +
    '.png">390 px</a></h2><article><section><img alt="Design" loading="lazy" src="art-' +
    ref +
    '" style="transform:translate(' +
    (q % 2 ? -50 : 0) +
    "%," +
    (q > 1 ? -50 : 0) +
    '%)"></section><a href="' +
    id +
    '.png"><img loading="lazy" style="max-width:' +
    a.width +
    'px" src="' +
    id +
    '.png" alt="Browser"></a></article>';
}
writeFileSync("evidence/index.html", html + "</html>");

writeFileSync("evidence/manifest.json",JSON.stringify(manifest,null,2))

if (process.env.GITHUB_ACTIONS === "true") await import("./review-f2.mjs");
