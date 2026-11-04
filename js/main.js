const el = (id) => document.getElementById(id);
const app = el("app");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const validRoutes = new Set(["home", "projects", "about", "advancements", "contact", "options"]);
let siteData = null;
let bootDismissed = false;
let returnProjectId = null;
let bootTimer = null;

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const filled = (value) => typeof value === "string" && value.trim().length > 0;

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
}

let timePreference = readStorage("andrew.time") === "night" ? "night" : "day";
let storedMotion = readStorage("andrew.motion");
let motionPreference = storedMotion === "full" || storedMotion === "reduced"
  ? storedMotion
  : reducedMotionQuery.matches
    ? "reduced"
    : "full";

function projectIcon(name) {
  const safeName = /^[a-z0-9-]+$/.test(name) ? name : "projects";
  return `<svg aria-hidden="true"><use href="#icon-${safeName}"></use></svg>`;
}

function externalLink(href, label, className = "") {
  return `<a class="${escapeHtml(className)}" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
}

function applyPreferences() {
  app.dataset.time = timePreference;
  app.dataset.motion = motionPreference;
  const night = timePreference === "night";
  const reduced = motionPreference === "reduced";
  el("time-toggle").textContent = `Time: ${night ? "Night" : "Day"}`;
  el("time-toggle").setAttribute("aria-pressed", String(night));
  el("motion-toggle").textContent = `Motion: ${reduced ? "Reduced" : "Full"}`;
  el("motion-toggle").setAttribute("aria-pressed", String(reduced));
  document.querySelector('meta[name="theme-color"]').setAttribute("content", night ? "#071221" : "#17281d");
}

function renderProjects() {
  el("projects-list").innerHTML = siteData.projects
    .map((project) => {
      const proof = project.proof[0];
      return `
        <a class="project-row" href="#project/${escapeHtml(project.id)}" data-project-id="${escapeHtml(project.id)}">
          <span class="project-slot">${projectIcon(project.icon)}</span>
          <span class="project-copy">
            <span class="project-heading">
              <h3>${escapeHtml(project.name)}</h3>
              <span class="project-category">${escapeHtml(project.category)}</span>
            </span>
            <span class="project-summary">${escapeHtml(project.summary)}</span>
          </span>
          <span class="project-proof">
            <strong>${escapeHtml(proof.value)}</strong>
            <span>${escapeHtml(proof.label)}</span>
            <svg class="project-arrow" aria-hidden="true"><use href="#icon-arrow"></use></svg>
          </span>
        </a>`;
    })
    .join("");
}

function renderProjectDetail(project) {
  const proof = project.proof
    .map(
      (item) => `
        <div class="proof-item">
          <strong>${escapeHtml(item.value)}</strong>
          <span>${escapeHtml(item.label)}</span>
        </div>`
    )
    .join("");
  const features = project.features
    .map((feature) => `<li>${escapeHtml(feature)}</li>`)
    .join("");
  const stack = project.stack
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  el("project-detail").innerHTML = `
    <header class="detail-hero">
      <span class="project-slot">${projectIcon(project.icon)}</span>
      <div>
        <span class="project-category">${escapeHtml(project.category)} · ${escapeHtml(project.repo)}</span>
        <h2 id="project-detail-title" data-route-heading tabindex="-1">${escapeHtml(project.name)}</h2>
        <span class="detail-status">${escapeHtml(project.status)}</span>
      </div>
    </header>
    <p class="detail-lede">${escapeHtml(project.summary)}</p>
    <div class="proof-grid" aria-label="Project evidence">${proof}</div>
    <div class="detail-grid">
      <section class="detail-section">
        <h3>What I built</h3>
        <p>${escapeHtml(project.detail)}</p>
      </section>
      <section class="detail-section">
        <h3>Inside the build</h3>
        <ul class="feature-list">${features}</ul>
      </section>
    </div>
    <ul class="tag-list" aria-label="Technology stack">${stack}</ul>
    <p class="detail-note">${escapeHtml(project.note)}</p>`;
  el("project-repo-link").href = project.url;
  el("project-repo-link").setAttribute("aria-label", `Open ${project.name} repository on GitHub`);
}

function renderAbout() {
  const person = siteData.person;
  const skills = person.skills
    .map(
      (skill) => `
        <div class="skill-item">
          <span class="skill-slot" aria-hidden="true"></span>
          <span>${escapeHtml(skill)}</span>
        </div>`
    )
    .join("");

  el("about-content").innerHTML = `
    <aside class="about-sidebar" aria-label="Player identity">
      <div class="portrait-frame">
        <img src="${escapeHtml(person.avatar)}" alt="Andrew Prakash's GitHub avatar" />
      </div>
      <section class="about-panel">
        <h3 class="profile-name">${escapeHtml(person.name)}</h3>
        <p class="profile-headline">${escapeHtml(person.headline)}</p>
        <dl class="profile-facts">
          <div><dt>Class</dt><dd>ML builder</dd></div>
          <div><dt>Focus</dt><dd>${escapeHtml(person.focus.join(" · "))}</dd></div>
          <div><dt>Mode</dt><dd>Measurable systems</dd></div>
        </dl>
      </section>
    </aside>
    <div class="about-main">
      <section class="about-panel">
        <h3>Current quest</h3>
        <p class="about-copy">${escapeHtml(person.bio)}</p>
        <p class="availability">${escapeHtml(person.availability)}</p>
      </section>
      <section class="about-panel">
        <h3>Inventory</h3>
        <div class="skill-grid">${skills}</div>
      </section>
    </div>`;
}

function renderAdvancements() {
  el("advancements-list").innerHTML = siteData.advancements
    .map((item) => {
      const architecture = item.architecture.length
        ? `<ul class="architecture-list">${item.architecture
            .map(
              (row) => `
                <li>
                  <strong>${escapeHtml(row.part)}</strong>
                  ${escapeHtml(row.detail)}
                </li>`
            )
            .join("")}</ul>`
        : "";
      const team = item.team.length
        ? `<p class="team-line">Team: ${item.team.map(escapeHtml).join(" · ")}</p>`
        : "";
      const links = `<div class="advancement-links">${item.links
        .map((link) => externalLink(link.url, link.label, "mc-button small-button"))
        .join("")}</div>`;
      const gallery = item.images.length
        ? `<div class="advancement-gallery">${item.images
            .map(
              (image) => `
                <figure>
                  <a href="${escapeHtml(image.src)}" target="_blank" rel="noopener noreferrer" aria-label="Open full image: ${escapeHtml(image.alt)}">
                    <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" loading="lazy" />
                  </a>
                </figure>`
            )
            .join("")}</div>`
        : "";

      return `
        <article class="advancement-card">
          <div class="advancement-content">
            <span class="advancement-status">
              <svg aria-hidden="true"><use href="#icon-advancements"></use></svg>
              ${escapeHtml(item.status)}
            </span>
            <h3>${escapeHtml(item.title)}</h3>
            <p class="advancement-event">${escapeHtml(item.event)}</p>
            <p class="advancement-summary">${escapeHtml(item.summary)}</p>
            ${architecture}
            ${team}
            ${links}
          </div>
          ${gallery}
        </article>`;
    })
    .join("");
}

function renderContact() {
  const channels = [
    { key: "github", name: "GitHub", detail: "Code, experiments, and project notes" },
    { key: "linkedin", name: "LinkedIn", detail: "Education, work, and hackathon updates" },
    { key: "x", name: "X", detail: "Short updates and conversations" },
    { key: "substack", name: "Substack", detail: "Longer writing and technical notes" }
  ];

  el("contact-links").innerHTML = channels
    .filter((channel) => filled(siteData.socials[channel.key]))
    .map(
      (channel) => `
        <a class="contact-link" href="${escapeHtml(siteData.socials[channel.key])}" target="_blank" rel="noopener noreferrer">
          <span>
            <strong>${escapeHtml(channel.name)}</strong>
            <small>${escapeHtml(channel.detail)}</small>
          </span>
          <svg aria-hidden="true"><use href="#icon-arrow"></use></svg>
        </a>`
    )
    .join("");
}

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, "") || "home";
  const [name, id] = raw.split("/");
  if (name === "project" && siteData) {
    const project = siteData.projects.find((item) => item.id === id);
    return project ? { name: "project", project } : { name: "projects" };
  }
  return { name: validRoutes.has(name) ? name : "home" };
}

function showRoute({ moveFocus = true } = {}) {
  if (!siteData) return;
  const route = parseRoute();
  const activeName = route.name;

  document.querySelectorAll("[data-screen]").forEach((screen) => {
    const active = screen.dataset.screen === activeName;
    screen.hidden = !active;
    screen.classList.toggle("is-active", active);
  });

  if (route.name === "project") {
    renderProjectDetail(route.project);
    document.title = `${route.project.name} | Andrew Prakash`;
  } else {
    const titles = {
      home: siteData.site.title,
      projects: "Project inventory | Andrew Prakash",
      about: "Player profile | Andrew Prakash",
      advancements: "Advancements | Andrew Prakash",
      contact: "Contact | Andrew Prakash",
      options: "Options | Andrew Prakash"
    };
    document.title = titles[route.name];
  }

  app.dataset.route = activeName;
  el("hotbar").hidden = activeName === "home";
  el("escape-hint").hidden = activeName === "home";

  const navRoute = activeName === "project" ? "projects" : activeName;
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === navRoute) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const activeScreen = document.querySelector(`[data-screen="${activeName}"]`);
  activeScreen.querySelector(".screen-body")?.scrollTo(0, 0);

  if (moveFocus) {
    window.requestAnimationFrame(() => {
      if (activeName === "projects" && returnProjectId) {
        const trigger = document.querySelector(`[data-project-id="${returnProjectId}"]`);
        if (trigger) {
          trigger.focus({ preventScroll: true });
          returnProjectId = null;
          return;
        }
      }
      activeScreen.querySelector("[data-route-heading]")?.focus({ preventScroll: true });
    });
  }
}

function dismissBoot() {
  if (bootDismissed) return;
  bootDismissed = true;
  window.clearInterval(bootTimer);
  el("boot-progress").style.width = "100%";
  el("boot-stage").textContent = "World ready · 100%";
  const boot = el("boot");
  if (motionPreference === "reduced" || reducedMotionQuery.matches) {
    boot.hidden = true;
    return;
  }
  boot.classList.add("is-leaving");
  window.setTimeout(() => {
    boot.hidden = true;
  }, 230);
}

function startBootProgress() {
  let progress = 0;
  bootTimer = window.setInterval(() => {
    progress = Math.min(88, progress + 8);
    el("boot-progress").style.width = `${progress}%`;
    el("boot-stage").textContent = progress < 48
      ? `Loading terrain · ${progress}%`
      : `Placing project blocks · ${progress}%`;
  }, 70);
}

function wireEvents() {
  window.addEventListener("hashchange", () => showRoute());

  document.addEventListener("click", (event) => {
    const projectLink = event.target.closest("[data-project-id]");
    if (projectLink) returnProjectId = projectLink.dataset.projectId;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!bootDismissed) {
      dismissBoot();
      return;
    }
    const route = parseRoute();
    if (route.name === "project") {
      window.location.hash = "projects";
    } else if (route.name !== "home") {
      window.location.hash = "home";
    }
  });

  el("skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    const activeScreen = document.querySelector("[data-screen]:not([hidden])");
    activeScreen?.querySelector("[data-route-heading]")?.focus();
  });

  el("boot-skip").addEventListener("click", dismissBoot);
  el("retry-button").addEventListener("click", () => window.location.reload());

  el("time-toggle").addEventListener("click", () => {
    timePreference = timePreference === "day" ? "night" : "day";
    writeStorage("andrew.time", timePreference);
    applyPreferences();
  });

  el("motion-toggle").addEventListener("click", () => {
    motionPreference = motionPreference === "full" ? "reduced" : "full";
    writeStorage("andrew.motion", motionPreference);
    applyPreferences();
  });

  reducedMotionQuery.addEventListener("change", (event) => {
    if (readStorage("andrew.motion")) return;
    motionPreference = event.matches ? "reduced" : "full";
    applyPreferences();
  });
}

async function boot() {
  applyPreferences();
  wireEvents();
  startBootProgress();

  try {
    const response = await fetch("data.json?v=20261104-1", { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load data.json (${response.status})`);
    const data = await response.json();
    if (!Array.isArray(data.projects) || !Array.isArray(data.advancements)) {
      throw new Error("World data has an invalid structure");
    }
    siteData = data;
    renderProjects();
    renderAbout();
    renderAdvancements();
    renderContact();
    showRoute({ moveFocus: false });
    window.setTimeout(dismissBoot, motionPreference === "reduced" ? 0 : 620);
  } catch (error) {
    dismissBoot();
    el("site-error").hidden = false;
    console.error(error);
  }
}

boot();
