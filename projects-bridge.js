/* =========================================================
   INZMAAM ALI PORTFOLIO — PROJECTS BRIDGE
   Ye script admin panel (admin.html) se add kiye gaye
   projects ko index.html ke project-grid me render karta hai.
   Kuch bhi hardcode change nahi hota — sab additive hai.
   ========================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "inzmaam_projects_v1";

  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* 1) Existing hardcoded cards ko padh kar default data banao (sirf first run par) */
  function seedFromDOM() {
    var cards = document.querySelectorAll(".project-card");
    var list = [];
    cards.forEach(function (card, i) {
      var img = card.querySelector(".project-image img");
      var badge = card.querySelector(".project-type");
      var link = card.querySelector(".project-info a");
      var h3 = card.querySelector(".project-info h3");
      var p = card.querySelector(".project-info p");
      list.push({
        id: "seed-" + i,
        title: h3 ? h3.textContent.trim() : "Untitled Project",
        description: p ? p.textContent.trim() : "",
        image: img ? img.getAttribute("src") : "",
        badge: badge ? badge.textContent.trim() : "",
        link: link ? link.href : "",
        category: card.getAttribute("data-category") || "web",
        featured: false
      });
    });
    return list;
  }

  function loadProjects() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (e) { /* corrupted data -> reseed */ }
    var seed = seedFromDOM();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); } catch (e) {}
    return seed;
  }

  /* 2) Same markup/classes as original HTML — style.css untouched kaam karega */
  function cardHTML(p) {
    var link = p.link
      ? '<a href="' + escapeHTML(p.link) + '" target="_blank" rel="noopener" aria-label="Open ' + escapeHTML(p.title) + '"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>'
      : "";
    var badge = p.badge ? '<span class="project-type">' + escapeHTML(p.badge) + "</span>" : "";
    var star = p.featured ? '<i class="fa-solid fa-star project-featured-star" title="Featured"></i>' : "";
    return (
      '<article class="project-card reveal' + (p.featured ? " is-featured" : "") + '" data-category="' + escapeHTML(p.category) + '" data-id="' + escapeHTML(p.id) + '">' +
        '<div class="project-image"><img src="' + escapeHTML(p.image) + '" alt="' + escapeHTML(p.title) + ' project">' + badge + star + "</div>" +
        '<div class="project-info"><div><h3>' + escapeHTML(p.title) + "</h3><p>" + escapeHTML(p.description) + "</p></div>" + link + "</div>" +
      "</article>"
    );
  }

  function render() {
    var grid = document.querySelector(".project-grid");
    if (!grid) return;

    var projects = loadProjects();
    if (!projects.length) return;

    // Featured projects sabse pehle, phir admin wali order
    projects.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });

    grid.innerHTML = projects.map(cardHTML).join("");

    // Featured star ka chhota style (additive, original design ko touch nahi karta)
    var style = document.createElement("style");
    style.textContent =
      ".project-featured-star{position:absolute;top:10px;right:10px;z-index:2;color:#ffd75e;" +
      "background:rgba(3,16,8,.72);border:1px solid rgba(255,215,94,.4);border-radius:50%;" +
      "width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:11px;}" +
      ".project-image{position:relative;}";
    document.head.appendChild(style);
  }

  render();
})();
