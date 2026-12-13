// Page-turn effect between the front page and project pages.
// Any link with data-turn="forward" or data-turn="back" turns the page.
(function () {
  const paper = document.getElementById("paper");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KEY = "paper-turn";
  const DURATION = 520; // ms — keep in sync with css/style.css

  // Fill in today's date and the year wherever asked
  const now = new Date();
  document.querySelectorAll(".today").forEach((el) => {
    el.textContent = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  });
  document.querySelectorAll(".year").forEach((el) => { el.textContent = now.getFullYear(); });

  if (!paper) return;

  // Arriving: finish the turn that the previous page started
  let dir = null;
  try { dir = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  if ((dir === "forward" || dir === "back") && !reduce) {
    const stage = document.createElement("div");
    stage.className = "leaf-stage";
    stage.innerHTML = `<div class="leaf leaf-${dir}"></div>`;
    document.body.appendChild(stage);
    paper.classList.add("reveal-" + dir);
    stage.firstChild.addEventListener("animationend", () => {
      stage.remove();
      paper.classList.remove("reveal-" + dir);
    });
  }

  // Leaving: lift the page, then go
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-turn]");
    if (!link || reduce) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target && link.target !== "_self") return;

    e.preventDefault();
    const d = link.dataset.turn === "back" ? "back" : "forward";
    try { sessionStorage.setItem(KEY, d); } catch (err) {}

    const mid = window.scrollY + window.innerHeight / 2;
    document.body.classList.add("turning");
    document.body.style.perspectiveOrigin = `50% ${mid}px`;
    paper.style.transformOrigin = `${d === "forward" ? "left" : "right"} ${mid}px`;
    paper.classList.add("turn-" + d);
    setTimeout(() => { window.location.href = link.href; }, DURATION - 40);
  });

  // Coming back with the browser's Back button: undo any half-turned page
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      paper.classList.remove("turn-forward", "turn-back");
      paper.style.transformOrigin = "";
      document.body.classList.remove("turning");
    }
  });
})();
