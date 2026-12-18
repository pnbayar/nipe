// Renders a course page from window.COURSE (defined in each course's index.html).
// To release a unit: set its status to "released", add slides:/notes: Google Drive links, and remove locked: true.
(function () {
  const C = window.COURSE;
  // A unit marked locked: true is shown as "Coming up" with no download buttons.
  // Delete locked: true from the unit in index.html to enable it.
  C.units = C.units.map(u => u.locked ? { ...u, status: "upcoming", slides: "", notes: "", extra: [] } : u);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const roman = ["", "I", "II", "III", "IV", "V", "VI"];
  const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "";
  const STATUS = { released: "Slides released", previous: "Earlier material", upcoming: "Coming up" };
  const statusOf = u => u.status !== "released" ? STATUS[u.status]
    : u.slides && u.notes ? "Slides and notes" : u.notes ? "Notes released" : STATUS.released;

  const totalHours = C.units.reduce((a, u) => a + u.hours, 0);
  const released = C.units.filter(u => u.status === "released").length;

  const strip = C.units.map(u => {
    const cls = u.status === "released" ? "on" : u.status === "previous" ? "old" : "";
    const cells = Array.from({ length: u.hours }, () => `<span class="cell ${cls}"></span>`).join("");
    return `<div class="u" style="flex:${u.hours}"><div class="cells">${cells}</div><div class="lab">Unit ${roman[u.n]}<span class="hh"> · ${u.hours} h</span></div></div>`;
  }).join("");

  const legend = [
    `<span><i style="background:var(--brass)"></i>Slides or notes released</span>`,
    C.units.some(u => u.status === "previous") ? `<span><i style="background:var(--teal)"></i>Earlier semester material available</span>` : "",
    C.units.some(u => u.status === "upcoming") ? `<span><i style="background:var(--ink-3)"></i>Coming up</span>` : "",
    `<span>Each cell is one teaching hour.</span>`
  ].join("");

  const unitCard = u => {
    const later = u.status === "upcoming";
    const links = [];
    if (u.slides) links.push(`<a class="btn solid" href="${esc(u.slides)}"${ext(u.slides)}>Slides (PDF)</a>`);
    if (u.notes) links.push(`<a class="btn${u.slides ? "" : " solid"}" href="${esc(u.notes)}"${ext(u.notes)}>Notes (PDF)</a>`);
    (u.extra || []).forEach(x => links.push(`<a class="btn" href="${esc(x[1])}"${ext(x[1])}>${esc(x[0])}</a>`));
    const sessions = u.sessions ? `<details class="sessions"><summary>${u.sessions.length} sessions</summary><ol>${u.sessions.map(s => `<li>${esc(s)}</li>`).join("")}</ol></details>` : "";
    return `<article class="unit-card${later ? " later" : ""}">
      <div class="unit-top"><span class="unit-code">Unit ${roman[u.n]} · ${u.hours} hours</span><span class="status">${statusOf(u)}</span></div>
      <h3>${esc(u.title)}</h3>
      <p class="topics">${esc(u.topics)}</p>
      ${sessions}
      ${links.length ? `<div class="unit-links">${links.join("")}</div>` : ""}
    </article>`;
  };

  const evalRows = C.evaluation.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="num">${esc(r[2])}</td></tr>`).join("");

  const labs = C.labs ? `
  <section id="labs"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Practicals</span><h2>${esc(C.labs.title)}</h2></div><p>${esc(C.labs.note)}</p></div>
    <ul class="list">${C.labs.items.map((l, i) => `<li><span class="k">${String(i + 1).padStart(2, "0")}</span><p>${esc(l)}</p></li>`).join("")}</ul>
  </div></section>` : "";

  document.title = `${C.short} · ${C.title}`;
  document.body.innerHTML = `
<header class="site-nav"><div class="nav-inner">
  <a class="nav-mark" href="../"><span class="dot"></span><span class="nm">DR.&nbsp;PRAVEEN&nbsp;N.</span><span class="sr">Home</span></a>
  <nav class="nav-links" aria-label="Sections">
    <a href="#units">Units</a>${C.labs ? `<a href="#labs">Labs</a>` : ""}<a href="#outcomes">Outcomes</a><a href="#evaluation">Evaluation</a><a href="#books">Books</a><a href="../#courses">All courses</a>
  </nav>
</div></header>
<main>
  <section class="hero"><div class="wrap">
    <div class="hero-inner">
      <div>
        <span class="eyebrow">${esc(C.code)} · ${esc(C.sem)} · Even Semester 2026–27</span>
        <h1>${esc(C.title)}</h1>
        <p class="lede">${esc(C.lede)}</p>
      </div>
      <div class="card-id">
        <div class="row"><span class="k">Type</span><span class="v">${esc(C.type)}</span></div>
        <div class="row"><span class="k">L-T-P-J</span><span class="v">${esc(C.ltpj)}</span></div>
        <div class="row"><span class="k">Credits</span><span class="v">${esc(C.credits)}</span></div>
        <div class="row"><span class="k">Hours</span><span class="v">${esc(C.hours)}</span></div>
        <div class="row"><span class="k">CIE + SEE</span><span class="v">50 + 50</span></div>
        <div class="row"><span class="k">Released</span><span class="v">${released} of ${C.units.length} units</span></div>
      </div>
    </div>
    <div class="strip" aria-label="${totalHours} teaching hours by unit"><div class="bar">${strip}</div><div class="legend">${legend}</div></div>
    <div class="times" aria-label="Weekly class times">${C.times.map(t => `<div><b>${esc(t[0])}</b><span>${esc(t[1])}</span></div>`).join("")}</div>
  </div></section>

  <section id="units"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Course content</span><h2>Units and lecture material</h2></div><p>Material is released unit by unit through the semester. Files open in Google Drive: sign in with your NITTE email ID to view them.</p></div>
    <div class="units">${C.units.map(unitCard).join("")}</div>
    <div class="res">${C.resources.map(r => `<a href="${esc(r[1])}"${ext(r[1])}>${esc(r[0])}</a>`).join("")}</div>
  </div></section>
  ${labs}
  <section id="outcomes"><div class="wrap two">
    <div>
      <div class="section-head"><div><span class="eyebrow">Outcomes</span><h2>What you will be able to do</h2></div></div>
      <ul class="list">${C.cos.map((c, i) => `<li><span class="k">CO${i + 1}</span><p>${esc(c)}</p></li>`).join("")}</ul>
    </div>
    <div id="evaluation">
      <div class="section-head"><div><span class="eyebrow">Assessment</span><h2>Evaluation</h2></div></div>
      <table><thead><tr><th>Component</th><th>Assessed through</th><th class="num">Marks</th></tr></thead>
      <tbody>${evalRows}</tbody><tfoot><tr><td>Total</td><td></td><td class="num">100</td></tr></tfoot></table>
      <p class="note">${esc(C.evaluation.note)}</p>
    </div>
  </div></section>

  <section id="books"><div class="wrap two">
    <div>
      <div class="section-head"><div><span class="eyebrow">Reading</span><h2>Textbooks</h2></div></div>
      <ol class="refs">${C.textbooks.map(b => `<li>${esc(b)}</li>`).join("")}</ol>
    </div>
    <div>
      <div class="section-head"><div><span class="eyebrow">Further reading</span><h2>References and links</h2></div></div>
      <ol class="refs">${C.references.map(b => `<li>${esc(b)}</li>`).join("")}${(C.links || []).map(l => `<li><a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a></li>`).join("")}</ol>
    </div>
  </div></section>
</main>
<footer class="wrap"><span>© 2026 Dr. Praveen N · NIPE, NITTE (Deemed to be University)</span><span>${esc(C.reg)}</span></footer>`;
})();
