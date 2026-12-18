/* ==========================================================
   main.js
   Builds the parts every page shares (header and footer) and
   fills in each page with the info from content.js.

   How it works: the HTML pages contain empty "slots" like
       <ul data-render="projects"></ul>
   This file finds every slot and fills it with HTML built from
   SITE (defined in content.js). You shouldn't need to edit this
   file to change your info. Edit content.js instead.
   ========================================================== */

(() => {
  const html = document.documentElement;
  const body = document.body;
  const page = body.dataset.page || ""; // which nav link to highlight
  const root = body.dataset.root || ""; // "../" on pages inside /blog

  /* ---------- Helpers ---------- */

  // Make text safe to put inside HTML, so a "<" shows up as a
  // character instead of starting a tag.
  const esc = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  // Paths in content.js are written from the site's top folder.
  // This adds "../" when we're on a page one folder down.
  // Full URLs ("https://...", "mailto:...") are left alone.
  const url = (path) => (/^([a-z]+:|#|\/)/i.test(path) ? path : root + path);

  // "2026-10-29" -> "29 Oct 2026"
  const formatDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  // Newest posts first.
  const sortedPosts = () => [...SITE.posts].sort((a, b) => b.date.localeCompare(a.date));

  // Your social links plus email, skipping any left blank.
  const contactLinks = () => {
    const links = SITE.socials.filter((link) => link.url);
    if (SITE.email) {
      links.push({ label: "Email", url: `mailto:${SITE.email}`, handle: SITE.email });
    }
    return links;
  };

  // One entry on the resume: dates on the left, details on the right.
  const timelineItem = ({ dates, title, subtitle, note, points = [] }) => `
    <li class="timeline-item">
      <p class="timeline-when">${esc(dates)}</p>
      <div>
        <h3>${esc(title)}</h3>
        ${subtitle ? `<p class="timeline-org">${esc(subtitle)}</p>` : ""}
        ${note ? `<p class="timeline-note">${esc(note)}</p>` : ""}
        ${points.length ? `<ul>${points.map((point) => `<li>${esc(point)}</li>`).join("")}</ul>` : ""}
      </div>
    </li>`;

  // Jobs and leadership roles share the same shape.
  const roles = (list = []) =>
    list
      .map((role) => timelineItem({ dates: role.dates, title: role.role, subtitle: role.org, points: role.points }))
      .join("");

  // One <li> per course: its code, name and an optional note.
  const courseItems = (courses) =>
    courses
      .map(
        (course) => `
          <li class="course">
            ${course.code ? `<span class="course-code">${esc(course.code)}</span>` : ""}
            <span class="course-name">${esc(course.name)}</span>
            ${course.note ? `<span class="course-note">${esc(course.note)}</span>` : ""}
          </li>`
      )
      .join("");

  /* ---------- Course Quest: the coursework game ----------
     Every course becomes a card you can open. Credit hours are XP,
     each cleared course is a level, each semester is a badge, and
     visitors collect the courses they open. */

  // A semester's state, from its status:
  //   cleared   no status (it's finished)
  //   active    a status mentioning "progress", e.g. "In progress"
  //   upcoming  any other status, e.g. "Registered"
  const termState = (term) =>
    !term.status ? "cleared" : /progress/i.test(term.status) ? "active" : "upcoming";

  // "ECEN 248" -> its subject's type from courseTypes, e.g. "Electric".
  const typeOf = (code = "") => (SITE.courseTypes || {})[code.split(" ")[0]] || "Normal";

  // "Fall 2026" -> "term-fall-2026", for linking to a semester.
  const termId = (term) => "term-" + term.term.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  // Every course in order, with its semester, state, type and position.
  const TERMS = (SITE.coursework || []).flatMap((stage) => stage.terms || []);
  const COURSES = TERMS.flatMap((term) =>
    (term.courses || []).map((course) => ({
      ...course,
      credits: course.credits || 0,
      termRef: term,
      termName: term.term,
      state: termState(term),
      status: term.status || "Cleared",
      type: typeOf(course.code),
    }))
  ).map((course, index) => ({ ...course, index }));

  const STATE_NAMES = { cleared: "cleared", active: "in progress", upcoming: "up next" };

  // One course card: a button that opens the course's entry.
  const courseCard = (course) => `
    <li class="course course-${course.state}" data-type="${esc(course.type.toLowerCase())}" data-code="${esc(course.code)}">
      <button type="button" class="course-card" data-course="${course.index}">
        <span class="course-code">${esc(course.code)}</span>
        <span class="course-name">${esc(course.name)}</span>
        <span class="course-state state-${course.state}" aria-hidden="true"></span>
        <span class="sr-only">, ${STATE_NAMES[course.state]}</span>
      </button>
    </li>`;

  // A semester: "Fall 2026" plus an optional status tag, then its courses.
  const termBlock = (term) => `
    <div class="term" id="${termId(term)}">
      <h4 class="term-name">
        ${esc(term.term)}
        ${term.status ? `<span class="term-status">${esc(term.status)}</span>` : ""}
      </h4>
      <ul class="courses">${COURSES.filter((course) => course.termRef === term).map(courseCard).join("")}</ul>
    </div>`;

  // Drawings for the coursework stages (Pokémon theme). They're
  // original SVG shapes in a 100×100 box: an egg, then a flame that
  // grows each year and finally gets wings.
  const OUTLINE = 'stroke="#1D2333" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
  const FLAME_OUTER = "M50 6 C61 25 79 40 77 62 C75 81 63 93 50 93 C36 93 23 82 23 63 C23 47 32 40 38 27 C42 38 46 41 50 6 Z";
  const FLAME_INNER = "M50 40 C57 52 65 60 64 72 C63 83 57 89 50 89 C42 89 36 83 36 73 C36 63 45 57 50 40 Z";
  const flame = (x, y, size) => `
    <g transform="translate(${x} ${y}) scale(${size}) translate(-50 -50)">
      <path d="${FLAME_OUTER}" fill="#F0702C" ${OUTLINE}/>
      <path d="${FLAME_INNER}" fill="#FFD23F"/>
    </g>`;
  const halo = (x, y, size) => `
    <g transform="translate(${x} ${y}) scale(${size}) translate(-50 -50)">
      <path d="${FLAME_OUTER}" fill="#D8342C" ${OUTLINE}/>
    </g>`;
  const WING = `
    <path d="M42 58 C31 35 16 24 3 26 C9 34 10 43 7 51 C14 50 20 54 21 62 C27 57 34 58 40 64 Z" fill="#F0702C" ${OUTLINE}/>
    <path d="M37 57 C29 41 19 33 11 32 C15 38 15 45 13 49 C19 49 23 53 24 58 C28 55 32 56 36 59 Z" fill="#2E9C9A"/>`;

  const EVOLUTION_ART = {
    egg: `
      <path d="M50 8 C71 8 84 42 84 61 C84 81 69 93 50 93 C31 93 16 81 16 61 C16 42 29 8 50 8 Z" fill="#FFF4DA" ${OUTLINE}/>
      <ellipse cx="37" cy="40" rx="7" ry="9" fill="#F0702C"/>
      <ellipse cx="63" cy="58" rx="9" ry="7" fill="#F0702C"/>
      <ellipse cx="40" cy="75" rx="5" ry="4" fill="#F0702C"/>`,
    small: flame(50, 56, 0.62),
    medium: halo(50, 52, 0.86) + flame(50, 60, 0.6),
    large: WING + `<g transform="matrix(-1 0 0 1 100 0)">${WING}</g>` + halo(50, 52, 0.78) + flame(50, 60, 0.54),
  };

  // The egg is drawn twice, as a top and bottom half cut along the
  // same zigzag as the crack (see .egg-top / .egg-bottom in the CSS),
  // so the top of the shell can pop off when it hatches. The crack
  // lines are drawn over it and grow as you scroll.
  const eggArt = (picture) => `
    <div class="egg">
      <div class="egg-half egg-bottom">${picture}</div>
      <div class="egg-half egg-top">${picture}</div>
      <svg class="egg-crack" viewBox="0 0 100 100">
        <path class="crack-main" pathLength="1" d="M50 48 L44 56 L36 46 L28 55 L20 46 L14 51"/>
        <path class="crack-main" pathLength="1" d="M50 48 L57 57 L65 46 L73 55 L81 47 L86 52"/>
        <path class="crack-branch" pathLength="1" d="M36 46 L33 38"/>
        <path class="crack-branch" pathLength="1" d="M65 46 L68 38 L66 33"/>
        <path class="crack-branch" pathLength="1" d="M57 57 L60 65"/>
      </svg>
    </div>`;

  const initials = () =>
    SITE.name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  /* ---------- What goes in each slot ----------
     Each key matches a data-render="..." value in the HTML. */

  const render = {
    name: () => esc(SITE.name),
    tagline: () => esc(SITE.tagline),

    // "No. 001 Engineer Pokémon DRAGON STEEL" for the Pokémon theme.
    // Each type gets a CSS class like "type-electric" for its color.
    dex: () => {
      const dex = SITE.pokedex;
      if (!dex) return "";
      const types = (dex.types || [])
        .map((type) => `<span class="type type-${esc(type.toLowerCase())}">${esc(type)}</span>`)
        .join("");
      return `<span class="dex-number">No. ${esc(dex.number)}</span> <span>${esc(dex.category)}</span> ${types}`;
    },

    pills: () =>
      contactLinks()
        .map((link) => `<li><a class="pill" href="${esc(url(link.url))}">${esc(link.label)}</a></li>`)
        .join(""),

    // About paragraphs may contain HTML on purpose (links, bold),
    // so they are not escaped.
    about: () => SITE.about.map((paragraph) => `<p>${paragraph}</p>`).join(""),

    projects: () =>
      SITE.projects
        .map((project) => {
          const title = project.url
            ? `<a href="${esc(url(project.url))}">${esc(project.title)}</a>`
            : esc(project.title);
          const tags = (project.tags || []).map((tag) => `<li class="tag">${esc(tag)}</li>`).join("");
          const links = (project.links || [])
            .map((link) => `<a href="${esc(url(link.url))}">${esc(link.label)}</a>`)
            .join("");
          return `
            <li class="project">
              <p class="project-year">${esc(project.year)}</p>
              <div>
                <h3>${title}</h3>
                <p class="project-desc">${esc(project.description)}</p>
                ${tags ? `<ul class="tags" aria-label="Built with">${tags}</ul>` : ""}
                ${links ? `<p class="project-links">${links}</p>` : ""}
              </div>
            </li>`;
        })
        .join(""),

    // <ul data-render="posts" data-limit="3"> shows the 3 newest.
    posts: (slot) => {
      const limit = Number(slot.dataset.limit) || Infinity;
      const heading = slot.dataset.heading || "h3";
      const posts = sortedPosts().slice(0, limit);
      if (!posts.length) return `<li class="empty">No posts yet. Check back soon.</li>`;
      return posts
        .map(
          (post) => `
            <li class="post-item">
              <time datetime="${esc(post.date)}">${formatDate(post.date)}</time>
              <div>
                <${heading}><a href="${esc(url(`blog/${post.slug}.html`))}">${esc(post.title)}</a></${heading}>
                <p>${esc(post.summary)}</p>
              </div>
            </li>`
        )
        .join("");
    },

    "contact-note": () => esc(SITE.contactNote),

    // The download button on the resume page, saved as "Krish-Pokle-Resume.pdf".
    "resume-download": () =>
      SITE.resumePdf
        ? `<a class="button" href="${esc(url(SITE.resumePdf))}" download="${esc(SITE.name.replace(/\s+/g, "-"))}-Resume.pdf">Download resume (PDF)</a>`
        : "",

    "email-button": () =>
      SITE.email ? `<a class="button" href="mailto:${esc(SITE.email)}">Email ${esc(SITE.email)}</a>` : "",

    // The contact line at the top of the resume.
    "contact-list": () => {
      const items = SITE.location ? [`<li>${esc(SITE.location)}</li>`] : [];
      contactLinks().forEach((link) => {
        items.push(`<li><a href="${esc(url(link.url))}">${esc(link.handle || link.label)}</a></li>`);
      });
      return items.join("");
    },

    experience: () => roles(SITE.experience),
    leadership: () => roles(SITE.leadership),

    education: () =>
      SITE.education
        .map((school) =>
          timelineItem({ dates: school.dates, title: school.degree, subtitle: school.school, note: school.note })
        )
        .join(""),

    // Projects on the resume: only the ones with bullet points.
    "resume-projects": () =>
      SITE.projects
        .filter((project) => project.points?.length)
        .map((project) =>
          timelineItem({
            dates: project.dates || project.year,
            title: project.title,
            subtitle: project.role,
            points: project.points,
          })
        )
        .join(""),

    skills: () =>
      SITE.skills
        .map(
          (group) => `
            <div class="skill-group">
              <h3>${esc(group.group)}</h3>
              <ul class="tags">${group.items.map((skill) => `<li class="tag">${esc(skill)}</li>`).join("")}</ul>
            </div>`
        )
        .join(""),

    // Resume: just the courses marked resume: true. Ones you haven't
    // finished get their semester's status ("In progress") as a note.
    coursework: () =>
      courseItems(
        (SITE.coursework || []).flatMap((stage) =>
          (stage.terms || []).flatMap((term) =>
            (term.courses || [])
              .filter((course) => course.resume)
              .map((course) => ({ ...course, note: course.note || term.status }))
          )
        )
      ),

    // Home: one stage per year, split into semesters. The art and stage
    // name only show in the Pokémon theme; other themes show a plain
    // list by year.
    evolution: () =>
      (SITE.coursework || [])
        .map((stage) => {
          const terms = stage.terms || [];
          const list = terms.length
            ? `<div class="evo-terms">${terms.map(termBlock).join("")}</div>`
            : stage.upcoming
              ? `<p class="course-upcoming">Courses to come.</p>`
              : "";
          // Your own picture if you set one, otherwise the built-in drawing.
          const picture = stage.image
            ? `<img src="${esc(url(stage.image))}" alt="" loading="lazy">`
            : `<svg viewBox="0 0 100 100">${EVOLUTION_ART[stage.art] || ""}</svg>`;
          const isEgg = stage.art === "egg";
          const art = isEgg ? eggArt(picture) : picture;
          const classes = ["evo-stage", stage.upcoming && "is-upcoming", isEgg && "is-egg"].filter(Boolean);
          return `
            <li class="${classes.join(" ")}">
              <div class="evo-art" aria-hidden="true">${art}</div>
              <div class="evo-head">
                <h3 class="evo-year">${esc(stage.year)}</h3>
                <p class="evo-name">${esc(stage.stage)}</p>
              </div>
              ${list}
            </li>`;
        })
        .join(""),

    // Course Quest's stats panel: level, XP bar, a badge per semester,
    // and the visitor's own collection of courses they've opened.
    "course-hud": () => {
      if (!COURSES.length) return "";
      const inState = (state) => COURSES.filter((course) => course.state === state);
      const xp = (list) => list.reduce((total, course) => total + course.credits, 0);
      const cleared = inState("cleared");
      const earned = xp(cleared);
      const active = xp(inState("active"));
      const upcoming = xp(inState("upcoming"));
      const share = (part) => `${((part / (earned + active + upcoming)) * 100).toFixed(2)}%`;

      // Gem colors for the semester badges, in order.
      const GEMS = ["#F7D02C", "#6390F0", "#7AC74C", "#EE8130", "#F95587", "#96D9D6", "#A98FF3"];
      const badges = TERMS.map((term, i) => {
        const state = termState(term);
        return `
          <li>
            <button type="button" class="badge badge-${state}" data-jump="${termId(term)}" style="--gem: ${GEMS[i % GEMS.length]}"
              aria-label="${esc(term.term)}, ${STATE_NAMES[state]}. Jump to this semester.">
              <span class="badge-gem" aria-hidden="true"></span>
              <span class="badge-label" aria-hidden="true">${esc(term.term)}</span>
            </button>
          </li>`;
      }).join("");

      return `
        <div class="hud-top">
          <div>
            <p class="hud-title">Course Quest</p>
            <p class="hud-player">
              ${esc(SITE.name.split(" ")[0])}
              <span class="hud-level" title="One level for every course cleared">Lv. <span data-count="${cleared.length}">${cleared.length}</span></span>
            </p>
          </div>
          <div class="hud-collection">
            <p><span data-collection>0</span> / ${COURSES.length} courses discovered</p>
            <button type="button" class="button hud-explore" data-explore>Explore a random course</button>
          </div>
        </div>
        <div class="xp" role="img" aria-label="${earned} XP earned, ${active} in progress, ${upcoming} registered">
          <span class="xp-fill xp-earned" style="--share: ${share(earned)}"></span>
          <span class="xp-fill xp-active" style="--share: ${share(active)}"></span>
        </div>
        <p class="xp-caption">
          <strong><span data-count="${earned}">${earned}</span> XP</strong> earned from ${cleared.length} cleared courses
          (1 XP per credit hour), with ${active} more in progress and ${upcoming} registered.
        </p>
        <ul class="hud-badges">${badges}</ul>
        <p class="hud-hint">Open a course to add it to your collection. Find all ${COURSES.length} to complete it.</p>
        <ul class="course-legend" aria-hidden="true">
          <li><span class="course-state state-cleared"></span>Cleared</li>
          <li><span class="course-state state-active"></span>In progress</li>
          <li><span class="course-state state-upcoming"></span>Up next</li>
        </ul>
        <p class="hud-complete" hidden>Collection complete! You've discovered every course.</p>`;
    },

    // Buttons that highlight one type of course, most common first.
    "course-filters": () => {
      const types = [...new Set(COURSES.map((course) => course.type))];
      const count = (type) => COURSES.filter((course) => course.type === type).length;
      types.sort((a, b) => count(b) - count(a));
      const chip = (value, label, n, typed = false) => `
        <button type="button" class="filter-chip" data-filter="${value}"${typed ? ` data-type="${value}"` : ""} aria-pressed="${value === "all"}">
          ${label} <span class="filter-count">${n}</span>
        </button>`;
      return (
        chip("all", "All", COURSES.length) +
        types.map((type) => chip(esc(type.toLowerCase()), esc(type), count(type), true)).join("")
      );
    },

    avatar: () => (SITE.photo ? `<img src="${esc(url(SITE.photo))}" alt="">` : esc(initials())),

    // The big buttons on links.html: your contact links, then
    // shortcuts to the rest of the site.
    "link-buttons": () => {
      const latest = sortedPosts()[0];
      const links = [
        ...contactLinks(),
        { label: "Projects", url: "index.html#projects", handle: "Things I've built" },
        { label: "Resume", url: "resume.html", handle: "Experience and skills" },
        { label: "Blog", url: "blog/index.html", handle: latest ? `Latest: ${latest.title}` : "" },
      ];
      return links
        .map(
          (link) => `
            <li>
              <a class="link-button" href="${esc(url(link.url))}">
                <span class="link-label">${esc(link.label)}</span>
                <span class="handle">${esc(link.handle || "")}</span>
              </a>
            </li>`
        )
        .join("");
    },
  };

  /* ---------- Header and footer ---------- */

  const NAV = [
    { id: "projects", label: "Projects", path: "index.html#projects" },
    { id: "resume", label: "Resume", path: "resume.html" },
    { id: "blog", label: "Blog", path: "blog/index.html" },
    { id: "links", label: "Links", path: "links.html" },
  ];

  const THEME_NAMES = {
    pokemon: "Pokémon",
    lavender: "Lavender",
  };

  const current = (id) => (id === page ? ' aria-current="page"' : "");

  const header = document.getElementById("site-header");
  if (header) {
    const navLinks = NAV.map(
      (item) => `<li><a href="${url(item.path)}"${current(item.id)}>${item.label}</a></li>`
    ).join("");

    const themeButtons = window.THEMES.map(
      (name) => `
        <button type="button" data-theme-choice="${name}" aria-pressed="false" title="${THEME_NAMES[name]}">
          <span class="swatch swatch-${name}" aria-hidden="true"></span>
          <span class="theme-name">${THEME_NAMES[name]}</span>
        </button>`
    ).join("");

    header.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="${url("index.html")}"${current("home")}>${esc(SITE.name)}</a>
        <nav class="site-nav" aria-label="Main"><ul>${navLinks}</ul></nav>
        <div class="theme-switch" role="group" aria-label="Theme">${themeButtons}</div>
      </div>`;
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.innerHTML = `
      <div class="container footer-inner">
        <p>© ${new Date().getFullYear()} ${esc(SITE.name)}</p>
        <p>Made by hand with HTML, CSS and JavaScript.</p>
        <p class="theme-credit">Pokémon is a trademark of Nintendo, Creatures and Game Freak. This fan theme isn't affiliated with them.</p>
      </div>`;
  }

  /* ---------- Fill every slot on the page ---------- */

  document.querySelectorAll("[data-render]").forEach((slot) => {
    const fill = render[slot.dataset.render];
    if (fill) slot.innerHTML = fill(slot);
  });

  /* ---------- Evolve on scroll (Pokémon theme) ----------
     Each coursework stage evolves the first time it scrolls into
     view: adding .is-evolved makes the CSS play the animation once.
     Upcoming years stay as silhouettes. */

  const stages = document.querySelectorAll(".evo-stage:not(.is-upcoming):not(.is-egg)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    stages.forEach((stage) => stage.classList.add("is-evolved"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-evolved");
          observer.unobserve(entry.target);
        });
      },
      // Tall cards (lots of courses) may never be 60% on screen at once
      // on a phone, so a third is enough.
      { threshold: 0.35 }
    );
    stages.forEach((stage) => observer.observe(stage));
  }

  /* ---------- The egg cracks as you scroll (Pokémon theme) ----------
     --crack goes from 0 to 1 as the egg's card moves from the bottom
     of the screen to the middle. The CSS uses it to draw the crack,
     the egg rocks as it cracks, and at 1 the top of the shell pops
     off. Scrolling back up closes it again. */

  const eggs = document.querySelectorAll(".evo-stage.is-egg");
  const updateEggs = () => {
    const screen = window.innerHeight;
    eggs.forEach((egg) => {
      const top = egg.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, (screen * 0.95 - top) / (screen * 0.4)));
      const hatched = progress >= 0.98;
      const wobble = hatched ? 0 : Math.sin(progress * 30) * 7 * progress;
      egg.style.setProperty("--crack", progress.toFixed(3));
      egg.style.setProperty("--wobble", `${wobble.toFixed(2)}deg`);
      egg.classList.toggle("is-hatched", hatched);
    });
  };

  if (eggs.length) {
    // Update at most once per frame, however fast the scroll events come.
    let queued = false;
    const queueUpdate = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        updateEggs();
        queued = false;
      });
    };
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    updateEggs();
  }

  /* ---------- Course Quest: making it playable ---------- */

  const game = document.getElementById("course-game");
  if (game && COURSES.length) {
    const status = document.getElementById("course-game-status");
    const smooth = reduceMotion ? "auto" : "smooth";

    // The visitor's collection: codes of the courses they've opened,
    // saved in their browser so it's still there when they come back.
    let seen = new Set();
    try {
      seen = new Set(JSON.parse(localStorage.getItem("course-quest") || "[]"));
    } catch (error) {}
    const save = () => {
      try {
        localStorage.setItem("course-quest", JSON.stringify([...seen]));
      } catch (error) {}
    };
    const discovered = () => COURSES.filter((course) => seen.has(course.code)).length;

    const refreshCollection = () => {
      game.querySelectorAll(".course[data-code]").forEach((item) => {
        item.classList.toggle("is-seen", seen.has(item.dataset.code));
      });
      game.querySelector("[data-collection]").textContent = discovered();
      const complete = discovered() === COURSES.length;
      game.classList.toggle("is-complete", complete);
      game.querySelector(".hud-complete").hidden = !complete;
    };
    refreshCollection();

    // The entry window that opens for a course. It's built once, and
    // each course just fills in its fields.
    const entry = document.createElement("dialog");
    entry.className = "course-entry";
    entry.setAttribute("aria-labelledby", "course-entry-name");
    entry.innerHTML = `
      <div class="entry-frame">
        <div class="entry-screen">
          <p class="entry-intro" data-field="intro" hidden></p>
          <p class="entry-code" data-field="code"></p>
          <h3 class="entry-name" id="course-entry-name" data-field="name"></h3>
          <p class="entry-type" data-field="type"></p>
          <dl class="entry-stats">
            <div><dt>Semester</dt><dd data-field="term"></dd></div>
            <div><dt>Credits</dt><dd data-field="credits"></dd></div>
            <div><dt>Status</dt><dd data-field="status"></dd></div>
          </dl>
          <p class="entry-xp" data-field="xp"></p>
        </div>
        <div class="entry-controls">
          <button type="button" class="entry-nav" data-entry="prev" aria-label="Previous course">◀</button>
          <span class="entry-count" data-field="count"></span>
          <button type="button" class="entry-nav" data-entry="next" aria-label="Next course">▶</button>
          <button type="button" class="entry-close" data-entry="close">Close</button>
        </div>
      </div>`;
    document.body.append(entry);
    const field = (name) => entry.querySelector(`[data-field="${name}"]`);
    let current = 0;

    const showCourse = (index, intro = "") => {
      current = (index + COURSES.length) % COURSES.length;
      const course = COURSES[current];
      const isNew = !seen.has(course.code);
      seen.add(course.code);
      save();
      refreshCollection();

      const finished = isNew && discovered() === COURSES.length;
      field("intro").hidden = !(intro || finished);
      field("intro").textContent = finished ? "That's all of them. Collection complete!" : intro;
      entry.dataset.type = course.type.toLowerCase(); // sets the window's color stripe
      field("code").textContent = course.code;
      field("name").textContent = course.name;
      field("type").innerHTML = `<span class="type type-${esc(course.type.toLowerCase())}">${esc(course.type)}</span>`;
      field("term").textContent = course.termName;
      field("credits").textContent = course.credits;
      field("status").textContent = course.status;
      field("xp").textContent = !course.credits
        ? "No credit hours, so no XP."
        : course.state === "cleared"
          ? `+${course.credits} XP earned`
          : `+${course.credits} XP when cleared`;
      field("count").textContent = `${current + 1} / ${COURSES.length}`;
      if (!entry.open) entry.showModal();
    };

    // Closing puts the keyboard focus back on the course you ended on.
    entry.addEventListener("close", () => {
      game.querySelector(`[data-course="${current}"]`)?.focus();
    });
    entry.addEventListener("click", (event) => {
      if (event.target === entry) entry.close(); // a click on the dimmed backdrop
      const action = event.target.closest("[data-entry]")?.dataset.entry;
      if (action === "prev") showCourse(current - 1);
      if (action === "next") showCourse(current + 1);
      if (action === "close") entry.close();
    });
    entry.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") showCourse(current - 1);
      if (event.key === "ArrowRight") showCourse(current + 1);
    });

    // Explore: jump to a random course the visitor hasn't opened yet.
    const explore = () => {
      const unseen = COURSES.filter((course) => !seen.has(course.code));
      const pool = unseen.length ? unseen : COURSES;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const card = game.querySelector(`[data-course="${pick.index}"]`);
      card.scrollIntoView({ behavior: smooth, block: "center" });
      card.parentElement.classList.add("is-spotted");
      setTimeout(() => {
        card.parentElement.classList.remove("is-spotted");
        showCourse(pick.index, unseen.length ? "You found a new course!" : "You've seen them all, but here's one again.");
      }, reduceMotion ? 0 : 700);
    };

    // Highlight one type of course and fade the rest.
    const filterBy = (value, chip) => {
      game.querySelectorAll("[data-filter]").forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
      const matches = COURSES.filter((course) => value === "all" || course.type.toLowerCase() === value);
      game.querySelectorAll(".course[data-type]").forEach((item) => {
        item.classList.toggle("is-dimmed", value !== "all" && item.dataset.type !== value);
      });
      status.textContent = value === "all"
        ? `Showing all ${COURSES.length} courses.`
        : `Highlighting ${matches.length} ${chip.firstChild.textContent.trim()} courses.`;
    };

    game.addEventListener("click", (event) => {
      const card = event.target.closest("[data-course]");
      if (card) showCourse(Number(card.dataset.course));

      const chip = event.target.closest("[data-filter]");
      if (chip) filterBy(chip.dataset.filter, chip);

      if (event.target.closest("[data-explore]")) explore();

      // Badges jump to their semester and flash it.
      const badge = event.target.closest("[data-jump]");
      if (badge) {
        const term = document.getElementById(badge.dataset.jump);
        term.scrollIntoView({ behavior: smooth, block: "start" });
        term.classList.remove("is-flashing");
        void term.offsetWidth; // restart the animation if it's already played
        term.classList.add("is-flashing");
      }
    });

    // The XP bar fills up (and the numbers count up) the first time the
    // stats panel scrolls into view.
    const hud = game.querySelector(".course-hud");
    const fill = () => {
      hud.classList.add("is-filled");
      if (reduceMotion) return;
      hud.querySelectorAll("[data-count]").forEach((number) => {
        const target = Number(number.dataset.count);
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / 1200);
          number.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    };
    if (reduceMotion || !("IntersectionObserver" in window)) {
      fill();
    } else {
      const hudObserver = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        fill();
        hudObserver.disconnect();
      }, { threshold: 0.5 });
      hudObserver.observe(hud);
    }
  }

  // <body data-title="Resume"> becomes "Resume | Krish Pokle".
  document.title = body.dataset.title ? `${body.dataset.title} | ${SITE.name}` : SITE.name;

  /* ---------- Theme switcher ---------- */

  const syncThemeButtons = () => {
    document.querySelectorAll("[data-theme-choice]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === html.dataset.theme));
    });
  };
  syncThemeButtons();

  document.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-theme-choice]");
    if (choice) {
      window.setTheme(choice.dataset.themeChoice);
      syncThemeButtons();
    }
  });

  // Always print in the Lavender theme (the lighter of the two reads
  // best on paper), then switch back afterwards.
  let themeBeforePrint;
  window.addEventListener("beforeprint", () => {
    themeBeforePrint = html.dataset.theme;
    html.dataset.theme = "lavender";
  });
  window.addEventListener("afterprint", () => {
    html.dataset.theme = themeBeforePrint;
  });
})();
