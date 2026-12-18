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

  /* ---------- Coursework: course cards ----------
     Every course on the home page is a card that opens an entry window
     with its type, semester, credits and status. */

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

  /* ---------- Road trip: map geometry ----------
     Latitude and longitude become x and y on the map, with x squeezed
     a little so Texas keeps its shape. The map data is in texas.js,
     which only the home page loads. */

  const HAS_MAP = typeof TEXAS !== "undefined";
  const SQUEEZE = Math.cos((31 * Math.PI) / 180); // Texas sits around 31°N
  const SCALE = 80; // map units per degree of latitude
  const MAP = HAS_MAP
    ? {
        width: (TEXAS.bounds.east - TEXAS.bounds.west) * SQUEEZE * SCALE,
        height: (TEXAS.bounds.north - TEXAS.bounds.south) * SCALE,
      }
    : { width: 0, height: 0 };

  const project = (lat, lon) => [
    +((lon - TEXAS.bounds.west) * SQUEEZE * SCALE).toFixed(1),
    +((TEXAS.bounds.north - lat) * SCALE).toFixed(1),
  ];

  // [[lat, lon], ...] -> an SVG path through those points.
  const mapPath = (points, closed = false) =>
    points.map(([lat, lon], i) => `${i ? "L" : "M"}${project(lat, lon).join(" ")}`).join("") + (closed ? "Z" : "");

  // The stops from content.js, each with its spot on the map.
  const TRIP = HAS_MAP
    ? (SITE.roadTrip || []).map((stop) => {
        const [x, y] = project(stop.lat, stop.lon);
        return { ...stop, x, y };
      })
    : [];

  // The road from stop i-1 to stop i, through its "via" points, as one
  // smooth curve (each point-to-point piece is a Bézier curve whose
  // handles follow the points on either side).
  const legPath = (i) => {
    const via = (TRIP[i].via || []).map(([lat, lon]) => {
      const [x, y] = project(lat, lon);
      return { x, y };
    });
    const points = [TRIP[i - 1], ...via, TRIP[i]];
    let d = `M${points[0].x} ${points[0].y}`;
    for (let k = 0; k < points.length - 1; k++) {
      const [p0, p1, p2, p3] = [points[k - 1] || points[k], points[k], points[k + 1], points[k + 2] || points[k + 1]];
      const c1 = [p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6].map((v) => v.toFixed(1));
      const c2 = [p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6].map((v) => v.toFixed(1));
      d += ` C${c1.join(" ")} ${c2.join(" ")} ${p2.x} ${p2.y}`;
    }
    return d;
  };

  // Stop icons, drawn with lines on a 24×24 grid.
  const TRIP_ICONS = {
    school: '<path d="M3 21h18M5 21V11l7-5 7 5v10M10 21v-5h4v5M12 6V2.5h4V5h-4"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M9 18h6v3H9z"/>',
    clipboard: '<path d="M7 4H5v17h14V4h-2M9 2.5h6v3H9zM8 10h8M8 14h8M8 18h5"/>',
    university: '<path d="M3 9l9-5 9 5M4 9h16M6 10v8M10 10v8M14 10v8M18 10v8M4 18h16M3 21h18"/>',
  };

  // The car, seen from above and pointing right (the way it drives).
  const CAR = `
    <rect class="car-wheel" x="-12" y="-11" width="8" height="4" rx="1.5"/>
    <rect class="car-wheel" x="5" y="-11" width="8" height="4" rx="1.5"/>
    <rect class="car-wheel" x="-12" y="7" width="8" height="4" rx="1.5"/>
    <rect class="car-wheel" x="5" y="7" width="8" height="4" rx="1.5"/>
    <rect class="car-body" x="-18" y="-9" width="36" height="18" rx="6"/>
    <rect class="car-glass" x="3" y="-7" width="7" height="14" rx="2"/>
    <rect class="car-glass" x="-13" y="-6.5" width="5" height="13" rx="2"/>
    <rect class="car-roof" x="-7" y="-6" width="9" height="12" rx="2"/>
    <rect class="car-light" x="15.5" y="-7" width="2.5" height="3.5" rx="1"/>
    <rect class="car-light" x="15.5" y="3.5" width="2.5" height="3.5" rx="1"/>`;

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

    // What the status dots on the course cards mean.
    "course-legend": () => `
      <li><span class="course-state state-cleared"></span>Cleared</li>
      <li><span class="course-state state-active"></span>In progress</li>
      <li><span class="course-state state-upcoming"></span>Up next</li>`,

    // The road trip: a map of Texas you drive around (main.js sets it
    // in motion further down), the stops as buttons, and a postcard
    // for the stop you're at.
    "road-trip": () => {
      if (!TRIP.length) return "";
      const land = mapPath(TEXAS.border, true);
      const roads = TEXAS.highways.map((road) => `<path d="${mapPath(road)}"/>`).join("");
      const legs = TRIP.slice(1).map((stop, i) => `<path class="trip-leg" data-leg="${i + 1}" d="${legPath(i + 1)}"/>`).join("");
      // Skip towns that are already one of your stops (the pin labels them).
      const towns = TEXAS.towns.filter((town) => !TRIP.some((stop) => stop.place === town.name)).map((town) => {
        const [x, y] = project(...town.at);
        const left = town.side === "left";
        return `
          <g class="map-town${town.major ? " is-major" : ""}" data-x="${x}" data-y="${y}">
            <circle r="3"/>
            <text x="${left ? -6 : 6}" y="4" text-anchor="${left ? "end" : "start"}">${esc(town.name)}</text>
          </g>`;
      }).join("");
      const regions = TEXAS.regions.map((region) => {
        const [x, y] = project(...region.at);
        return `<g class="map-region" data-x="${x}" data-y="${y}"><text text-anchor="middle">${esc(region.name)}</text></g>`;
      }).join("");
      const pins = TRIP.map((stop, i) => `
        <g class="trip-pin" data-stop="${i}" data-x="${stop.x}" data-y="${stop.y}">
          <circle class="pin-ring" r="27"/>
          <circle class="pin-body" r="20"/>
          <g class="pin-icon" transform="translate(-11 -11) scale(0.92)">${TRIP_ICONS[stop.icon] || TRIP_ICONS.school}</g>
          <g class="pin-check" transform="translate(15 -15)"><circle r="7.5"/><path d="M-3.5 0 L-1 2.5 L3.5 -2.5"/></g>
          <text class="pin-label" y="38" text-anchor="middle">${esc(stop.place)}</text>
        </g>`).join("");
      const chips = TRIP.map((stop, i) => `
        <li>
          <button type="button" class="trip-chip" data-go="${i}">
            <span class="trip-chip-number" aria-hidden="true">${i + 1}</span>
            <span>${esc(stop.place)}<span class="sr-only">: ${esc(stop.name)}</span></span>
          </button>
        </li>`).join("");
      const mini = (cls) => `<path class="${cls}" d="${land}"/>`;
      return `
        <div class="trip-map">
          <svg class="trip-svg" viewBox="0 0 ${MAP.width} ${MAP.height}" role="img"
            aria-label="Map of Texas showing the road trip from ${esc(TRIP[0].place)} to ${esc(TRIP[TRIP.length - 1].place)}">
            <rect class="map-sea" x="-2000" y="-2000" width="${MAP.width + 4000}" height="${MAP.height + 4000}"/>
            <path class="map-land" d="${land}"/>
            <g class="map-roads">${roads}</g>
            <g class="trip-route">${legs}</g>
            <g class="map-labels">${regions}${towns}</g>
            <g class="trip-pins">${pins}</g>
            <g class="trip-car" aria-hidden="true">${CAR}</g>
          </svg>
          <svg class="trip-mini" viewBox="0 0 ${MAP.width} ${MAP.height}" aria-hidden="true">
            ${mini("mini-land")}
            <rect class="mini-view"/>
            <circle class="mini-car" r="22"/>
          </svg>
          <button type="button" class="trip-zoom" data-trip="zoom">Whole map</button>
          <div class="trip-start">
            <p>Hop in: this road trip runs through the places that got me to Texas A&M.</p>
            <button type="button" class="button" data-trip="start">Start the trip</button>
          </div>
        </div>
        <div class="trip-controls">
          <button type="button" class="trip-step" data-trip="back" aria-label="Drive back to the previous stop">◀</button>
          <ol class="trip-chips">${chips}</ol>
          <button type="button" class="trip-step" data-trip="next" aria-label="Drive to the next stop">▶</button>
        </div>
        <div class="trip-postcard"></div>`;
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

  /* ---------- Course entry window ----------
     Clicking a course card opens a window with its details. */

  const game = document.getElementById("course-game");
  const smooth = reduceMotion ? "auto" : "smooth";

  if (game && COURSES.length) {
    // Built once; each course just fills in the fields.
    const entry = document.createElement("dialog");
    entry.className = "course-entry";
    entry.setAttribute("aria-labelledby", "course-entry-name");
    entry.innerHTML = `
      <div class="entry-frame">
        <div class="entry-screen">
          <p class="entry-code" data-field="code"></p>
          <h3 class="entry-name" id="course-entry-name" data-field="name"></h3>
          <p class="entry-type" data-field="type"></p>
          <dl class="entry-stats">
            <div><dt>Semester</dt><dd data-field="term"></dd></div>
            <div><dt>Credits</dt><dd data-field="credits"></dd></div>
            <div><dt>Status</dt><dd data-field="status"></dd></div>
          </dl>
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

    const showCourse = (index) => {
      current = (index + COURSES.length) % COURSES.length;
      const course = COURSES[current];
      entry.dataset.type = course.type.toLowerCase(); // sets the window's color stripe
      field("code").textContent = course.code;
      field("name").textContent = course.name;
      field("type").innerHTML = `<span class="type type-${esc(course.type.toLowerCase())}">${esc(course.type)}</span>`;
      field("term").textContent = course.termName;
      field("credits").textContent = course.credits;
      field("status").textContent = course.status;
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

    game.addEventListener("click", (event) => {
      const card = event.target.closest("[data-course]");
      if (card) showCourse(Number(card.dataset.course));

      // Semester buttons (on the College Station postcard) jump down to
      // that semester's courses and flash them.
      const jump = event.target.closest("[data-jump]");
      if (jump) {
        const term = document.getElementById(jump.dataset.jump);
        term.scrollIntoView({ behavior: smooth, block: "start" });
        term.classList.remove("is-flashing");
        void term.offsetWidth; // restart the animation if it already played
        term.classList.add("is-flashing");
      }
    });
  }

  /* ---------- Road trip: driving around the map ----------
     The map starts zoomed out on all of Texas. Once you start, the
     camera zooms in and follows the car from stop to stop along the
     roads, pulling back a little on long drives. */

  const trip = document.getElementById("road-trip");
  if (trip && TRIP.length) {
    const svg = trip.querySelector(".trip-svg");
    const car = trip.querySelector(".trip-car");
    const pins = [...trip.querySelectorAll(".trip-pin")];
    const labels = [...trip.querySelectorAll(".map-town, .map-region")];
    const legs = [...trip.querySelectorAll(".trip-leg")]; // legs[i - 1] runs from stop i-1 to stop i
    const chips = [...trip.querySelectorAll("[data-go]")];
    const postcard = trip.querySelector(".trip-postcard");
    const zoomButton = trip.querySelector('[data-trip="zoom"]');
    const backButton = trip.querySelector('[data-trip="back"]');
    const nextButton = trip.querySelector('[data-trip="next"]');
    const miniView = trip.querySelector(".mini-view");
    const miniCar = trip.querySelector(".mini-car");
    const status = document.getElementById("road-trip-status");

    const ZOOM_PX = 5; // screen pixels per map unit when following the car
    const SPEED = 90; // map units per second while driving

    // The stops this visitor has been to, saved in their browser.
    const key = (stop) => `${stop.place}|${stop.name}`;
    let visited = new Set();
    try {
      visited = new Set(JSON.parse(localStorage.getItem("road-trip") || "[]"));
    } catch (error) {}
    const saveVisited = () => {
      try {
        localStorage.setItem("road-trip", JSON.stringify([...visited]));
      } catch (error) {}
    };

    let current = -1; // the stop you're at, or -1 before the trip starts
    let driving = false;
    let bump = 0; // extra zoom-out during a long drive
    const carAt = { x: TRIP[0].x, y: TRIP[0].y, angle: 0 };

    /* The camera: the centre (x, y) and width (w) of what's on screen,
       in map units. "aim" says where it should be heading. */
    const width = () => svg.getBoundingClientRect().width || 600;
    const aspect = () => {
      const box = svg.getBoundingClientRect();
      return box.width ? box.height / box.width : 0.6;
    };
    const borderBox = (() => {
      const points = TEXAS.border.map(([lat, lon]) => project(lat, lon));
      const xs = points.map(([x]) => x);
      const ys = points.map(([, y]) => y);
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    })();
    const wholeMap = () => {
      const w = Math.max(borderBox.x1 - borderBox.x0, (borderBox.y1 - borderBox.y0) / aspect()) * 1.06;
      return { x: (borderBox.x0 + borderBox.x1) / 2, y: (borderBox.y0 + borderBox.y1) / 2, w };
    };
    const followCar = () => ({ x: carAt.x, y: carAt.y, w: (width() / ZOOM_PX) * (1 + bump) });
    let aim = wholeMap;
    let camera = null;

    const show = (view) => {
      camera = view;
      const h = view.w * aspect();
      svg.setAttribute("viewBox", `${view.x - view.w / 2} ${view.y - h / 2} ${view.w} ${h}`);

      // Pins, labels and the car stay the same size on screen however far
      // you zoom, so they're drawn in screen pixels and scaled back here.
      const pxPerUnit = width() / view.w;
      const zoomed = Math.min(1, Math.max(0, pxPerUnit / ZOOM_PX)); // 0 = whole map, 1 = following the car
      const unit = 1 / pxPerUnit;
      const pinSize = unit * Math.max(0.36, zoomed);
      pins.forEach((pin) => pin.setAttribute("transform", `translate(${pin.dataset.x} ${pin.dataset.y}) scale(${pinSize})`));
      labels.forEach((label) => label.setAttribute("transform", `translate(${label.dataset.x} ${label.dataset.y}) scale(${unit})`));
      car.setAttribute("transform", `translate(${carAt.x} ${carAt.y}) rotate(${carAt.angle}) scale(${unit * Math.max(0.55, zoomed)})`);
      trip.classList.toggle("is-zoomed", zoomed > 0.55);

      // The corner map: a box for what's on screen and a dot for the car.
      miniView.setAttribute("x", view.x - view.w / 2);
      miniView.setAttribute("y", view.y - h / 2);
      miniView.setAttribute("width", view.w);
      miniView.setAttribute("height", h);
      miniCar.setAttribute("cx", carAt.x);
      miniCar.setAttribute("cy", carAt.y);
    };

    // Ease the camera toward where it's aiming, a bit each frame.
    let frame = null;
    const glide = () => {
      const goal = aim();
      if (reduceMotion || !camera) {
        show(goal);
        frame = null;
        return;
      }
      const next = {
        x: camera.x + (goal.x - camera.x) * 0.14,
        y: camera.y + (goal.y - camera.y) * 0.14,
        w: camera.w * Math.pow(goal.w / camera.w, 0.14),
      };
      show(next);
      const settled = Math.hypot(goal.x - next.x, goal.y - next.y) < 0.05 && Math.abs(goal.w / next.w - 1) < 0.002;
      if (settled && !driving) {
        show(goal);
        frame = null;
        return;
      }
      frame = requestAnimationFrame(glide);
    };
    const moveCamera = () => {
      if (!frame) frame = requestAnimationFrame(glide);
    };

    // The postcard for the stop you're at.
    const postcardFor = (i) => {
      const stop = TRIP[i];
      const last = i === TRIP.length - 1;
      const everywhere = TRIP.every((s) => visited.has(key(s)));
      const semesters = stop.coursework
        ? `<p class="postcard-more">My semesters here:</p>
           <ul class="postcard-semesters">${TERMS.map((term) => `
             <li><button type="button" data-jump="${termId(term)}">
               ${esc(term.term)} <span class="postcard-count">${(term.courses || []).length} courses</span>
               ${term.status ? `<span class="term-status">${esc(term.status)}</span>` : ""}
             </button></li>`).join("")}
           </ul>`
        : "";
      return `
        <div class="postcard-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${TRIP_ICONS[stop.icon] || TRIP_ICONS.school}</svg></div>
        <div class="postcard-text">
          <p class="postcard-place">Stop ${i + 1} of ${TRIP.length}: ${esc(stop.place)}</p>
          <h3 class="postcard-name">${esc(stop.name)}</h3>
          <p class="postcard-story">${esc(stop.story)}</p>
          ${semesters}
          ${last
            ? everywhere ? `<p class="postcard-done">End of the road: you've been to every stop.</p>` : ""
            : `<button type="button" class="button postcard-next" data-trip="next">Drive to ${esc(TRIP[i + 1].place)}</button>`}
        </div>`;
    };

    const arrive = (i) => {
      current = i;
      visited.add(key(TRIP[i]));
      saveVisited();
      pins.forEach((pin, n) => {
        pin.classList.toggle("is-current", n === i);
        pin.classList.toggle("is-visited", visited.has(key(TRIP[n])));
      });
      chips.forEach((chip, n) => {
        if (n === i) chip.setAttribute("aria-current", "step");
        else chip.removeAttribute("aria-current");
        chip.classList.toggle("is-visited", visited.has(key(TRIP[n])));
      });
      backButton.disabled = i === 0;
      nextButton.disabled = i === TRIP.length - 1;
      postcard.innerHTML = postcardFor(i);
      status.textContent = `Arrived at ${TRIP[i].name} in ${TRIP[i].place}.`;
      trip.classList.remove("is-driving");
    };

    // Put the car a given distance along a list of road pieces, facing
    // the way it's going.
    const placeCar = (steps, distance) => {
      for (const step of steps) {
        if (distance <= step.length || step === steps[steps.length - 1]) {
          const along = Math.min(step.length, Math.max(0, distance));
          const at = step.reverse ? step.length - along : along;
          const point = step.leg.getPointAtLength(at);
          const ahead = step.leg.getPointAtLength(Math.min(step.length, at + 1));
          const behind = step.leg.getPointAtLength(Math.max(0, at - 1));
          const [dx, dy] = step.reverse ? [behind.x - ahead.x, behind.y - ahead.y] : [ahead.x - behind.x, ahead.y - behind.y];
          carAt.x = point.x;
          carAt.y = point.y;
          if (dx || dy) carAt.angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          return;
        }
        distance -= step.length;
      }
    };

    const start = () => {
      trip.classList.add("is-started");
      aim = followCar;
      zoomButton.textContent = "Whole map";
      arrive(0);
      moveCamera();
    };

    const drive = (to) => {
      if (driving || to < 0 || to >= TRIP.length || to === current) return;
      if (current === -1) {
        start();
        if (to > 0) setTimeout(() => drive(to), reduceMotion ? 0 : 900);
        return;
      }
      // The road pieces between here and there, in driving order.
      const forward = to > current;
      const steps = [];
      for (let i = current; i !== to; i += forward ? 1 : -1) {
        const leg = legs[(forward ? i + 1 : i) - 1];
        steps.push({ leg, length: leg.getTotalLength(), reverse: !forward });
      }
      const total = steps.reduce((sum, step) => sum + step.length, 0);
      const duration = Math.min(5200, Math.max(900, (total / SPEED) * 1000));

      driving = true;
      aim = followCar;
      zoomButton.textContent = "Whole map";
      trip.classList.add("is-driving");
      status.textContent = `Driving to ${TRIP[to].place}.`;

      if (reduceMotion) {
        placeCar(steps, total);
        driving = false;
        arrive(to);
        moveCamera();
        return;
      }
      const began = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - began) / duration);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        placeCar(steps, eased * total);
        bump = Math.min(0.9, total / 250) * Math.sin(Math.PI * t);
        moveCamera();
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          driving = false;
          bump = 0;
          arrive(to);
          moveCamera();
        }
      };
      requestAnimationFrame(tick);
    };

    trip.addEventListener("click", (event) => {
      const action = event.target.closest("[data-trip]")?.dataset.trip;
      if (action === "start") start();
      if (action === "next") drive(current + 1);
      if (action === "back") drive(current - 1);
      if (action === "zoom") {
        const zoomingOut = aim !== wholeMap;
        aim = zoomingOut ? wholeMap : followCar;
        zoomButton.textContent = zoomingOut ? "Back to the car" : "Whole map";
        moveCamera();
      }
      const chip = event.target.closest("[data-go]");
      if (chip) drive(Number(chip.dataset.go));
      const pin = event.target.closest(".trip-pin");
      if (pin) drive(Number(pin.dataset.stop));
    });

    // Arrow keys drive back and forth while you're using the road trip.
    trip.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") drive(current === -1 ? 0 : current + 1);
      if (event.key === "ArrowLeft") drive(current - 1);
    });

    window.addEventListener("resize", () => show(aim()));

    // Before the trip starts: show the stops you've already been to.
    pins.forEach((pin, n) => pin.classList.toggle("is-visited", visited.has(key(TRIP[n]))));
    chips.forEach((chip, n) => chip.classList.toggle("is-visited", visited.has(key(TRIP[n]))));
    backButton.disabled = true;
    show(wholeMap());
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
