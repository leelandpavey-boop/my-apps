// Shared menu bar for every running page. Index views are hash routes; other sections are pages.
(() => {
  const NAV = [
    { label: "Home", href: "./", views: ["home"] },
    { label: "Today", href: "commander.html", page: "commander.html" },
    { label: "Training", href: "./#training", views: ["overview"] },
    { label: "Race", href: "./#race", views: ["tokyo", "london"] },
    { label: "Race day", href: "racer.html", page: "racer.html" },
    { label: "Strength", href: "strength.html", page: "strength.html" },
    { label: "Fitness", href: "./#fitness", views: ["fitness"] },
    { label: "Form & HR", href: "./#form", views: ["form", "hr"] },
    { label: "History", href: "./#marathons", views: ["marathons", "review"] },
    { label: "HR vs builds", href: "heart.html", page: "heart.html" },
    { label: "Plan check", href: "private.html", page: "private.html" },
  ];
  window.HQ_NAV = NAV;
  // this page's file name ("" for the home page), so the menu works at / and inside a GitHub Pages folder
  const HERE = location.pathname.split("/").pop().replace(/^index\.html$/, "");
  const days = Math.ceil((new Date(2027, 2, 7) - new Date(new Date().toDateString())) / 86400000);
  const nav = document.createElement("nav");
  nav.className = "hq-nav"; nav.setAttribute("aria-label", "Sections");
  nav.innerHTML = `<a class="brand" href="./">RUN<em>HQ</em></a><div class="links">${NAV.map((n, i) => `<a href="${n.href}" data-i="${i}">${n.label}</a>`).join("")}</div>`
    + (days >= 0 ? `<span class="count">Tokyo<b>${days}</b>days</span>` : "");
  const rule = document.createElement("div"); rule.className = "hq-rule";
  document.body.prepend(nav, rule);
  document.body.classList.add("hq");
  window.hqNavMark = (view) => {
    const p = HERE;
    nav.querySelectorAll(".links a").forEach((a) => {
      const n = NAV[a.dataset.i];
      const on = n.page ? p === n.page : p === "" && n.views.includes(view);
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
  };
  if (HERE !== "") window.hqNavMark();
})();
