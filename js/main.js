// Prints the front page stories from PROJECTS (js/projects.js)
(function () {
  const stories = document.getElementById("stories");
  const toc = document.getElementById("toc");
  if (!stories || typeof PROJECTS === "undefined") return;

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const photo = (p) => {
    const img = p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.caption || p.headline)}" loading="lazy">`
      : `<div class="halftone" aria-hidden="true"><span>Photo</span></div>`;
    const cap = p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : "";
    return `<figure class="photo">${img}${cap}</figure>`;
  };

  stories.innerHTML = PROJECTS.map((p, i) => {
    const size = ["lead", "wide"].includes(p.size) ? p.size : "normal";
    const showPhoto = size !== "normal" || p.image;
    const pageNo = i + 2;
    if (p.comingSoon) {
      return `
      <div class="story story-${size} story-soon">
        <div class="story-text">
          <p class="kicker">Stop the presses</p>
          <h2 class="headline">${esc(p.headline || "More Projects Coming Soon")}</h2>
          ${p.deck ? `<p class="deck">${esc(p.deck)}</p>` : ""}
          ${p.summary ? `<p class="excerpt">${esc(p.summary)}</p>` : ""}
          <span class="jump">In a future edition</span>
        </div>
      </div>`;
    }
    return `
      <a class="story story-${size}" href="${esc(p.page)}" data-turn="forward">
        ${showPhoto && size === "wide" ? photo(p) : ""}
        <div class="story-text">
          <p class="kicker">${esc((p.tags || []).join(" · "))}</p>
          <h2 class="headline">${esc(p.headline)}</h2>
          ${p.deck ? `<p class="deck">${esc(p.deck)}</p>` : ""}
          ${showPhoto && size !== "wide" ? photo(p) : ""}
          <p class="excerpt${size === "lead" ? " dropcap" : ""}">${esc(p.summary)}</p>
          <span class="jump">Continued on Page ${pageNo} &#9656;</span>
        </div>
      </a>`;
  }).join("");

  if (toc) {
    toc.innerHTML = PROJECTS.map((p, i) => p.comingSoon
      ? `<li class="toc-soon"><span>${esc(p.headline || "More Projects Coming Soon")}</span><span class="leader"></span><span>&mdash;</span></li>`
      : `<li><a href="${esc(p.page)}" data-turn="forward">
          <span>${esc(p.headline)}</span><span class="leader"></span><span>${i + 2}</span>
        </a></li>`).join("");
  }
})();
