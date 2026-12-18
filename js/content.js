/* ==========================================================
   content.js
   Everything about YOU lives in this file. Edit it and every
   page on the site updates: home, resume, blog list and links.
   ========================================================== */

const SITE = {
  name: "Krish Pokle",

  // One sentence under your name on the home page.
  // "\u00A0" is a space that never breaks, so "Texas A&M" stays on one line.
  tagline: "Electrical engineering student at Texas\u00A0A&M.",

  location: "Plano, Texas",
  email: "krishpokle@gmail.com",

  // Your Pokédex entry, shown above your name in the Pokémon theme.
  // Types can be any of the 18: Normal, Fire, Water, Electric, Grass,
  // Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost,
  // Dragon, Dark, Steel, Fairy.
  pokedex: {
    number: "001",
    category: "Engineer Pokémon",
    types: ["Dragon", "Steel"],
  },

  // Path to a photo of you, e.g. "assets/me.jpg". Leave it empty
  // ("") to show your initials in a circle instead.
  photo: "",

  // Your resume as a PDF, for the download button on the resume page.
  // To update it, replace this file with your new one (same name).
  resumePdf: "assets/Krish-Pokle-Resume.pdf",

  // Shown on the home page, resume and links page.
  // Set a url to "" to hide that link everywhere.
  socials: [
    { label: "GitHub", url: "https://github.com/KrishPokle", handle: "github.com/KrishPokle" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/kpokle/", handle: "linkedin.com/in/kpokle" },
  ],

  // A few short paragraphs for the About section.
  // You can use simple HTML here, like <a href="...">links</a>.
  about: [
    "Hi, I'm Krish. I'm studying electrical engineering at Texas A&M University with a minor in mathematics, as part of the Craig and Brown Honors program in the College of Engineering.",
    "I like building on both sides of the line between hardware and software. That means designing PCBs in KiCad and 3D-printing parts, like the solar-powered RC car below, and shipping full-stack web apps, like <a href=\"https://clampus.com\">Clampus</a>, a platform that helps Texas A&M students find clubs and opportunities.",
    "Outside of class, I'm a member of IEEE, and I've been a USTA tennis official since 2022, refereeing more than 50 tournaments.",
  ],

  // The line above the email button in the Contact section.
  contactNote: "Email is the best way to reach me. I'm always happy to talk about projects, ideas or opportunities.",

  // Your projects, shown on the home page in this order.
  //   url         makes the title a link
  //   links       extra links shown below the description
  //   role, dates and points are for the resume page; projects
  //   without points only appear on the home page.
  projects: [
    {
      title: "Solar-powered RC car",
      year: "",
      description: "An RC car that charges itself from a solar panel. I designed the charging and motor-control electronics on a custom two-layer PCB, and modeled and 3D-printed a Porsche-style chassis.",
      tags: ["KiCad", "PCB design", "Fusion 360", "3D printing"],
      url: "",
      links: [],
      role: "",
      dates: "",
      points: [
        "Designed and assembled a solar-powered RC car integrating a photovoltaic charging circuit, LiPo battery management via TP4056, and dual DC motor control using an L9110S H-bridge driver.",
        "Designed a custom 2-layer PCB in KiCad including schematic capture, component footprint assignment, net routing, and Gerber file generation for JLCPCB fabrication.",
        "Modeled a Porsche-style RC car chassis in Autodesk Fusion 360 and prepared optimized STL files for FDM 3D printing on a Creality Ender 3 Pro using PLA filament.",
      ],
    },
    {
      title: "RTL Doctor",
      year: 2026,
      description: "An AI agent that finds and repairs bugs in Verilog hardware code, built with a partner for a machine learning course. Its fine-tuned repair model fixes about 74% of checkable bugs, up from a 34% baseline.",
      tags: ["Python", "Verilog", "LoRA", "DeepSeek Coder", "pandas"],
      url: "",
      links: [],
      role: "Machine Learning Project",
      dates: "Fall 2026",
      points: [
        "Built an AI agent that scans Verilog files to detect and automatically repair hardware description bugs, developed with a partner for a machine learning course.",
        "Fine-tuned a DeepSeek Coder repair model with LoRA to automatically fix ~74% of checkable Verilog bugs, up from a 34% baseline.",
        "Engineered a data pipeline of open-source GitHub Verilog with Python-injected bugs (pandas, 80/10/10 train/validation/test split) and paired the repair model with a separate bug-detection model achieving ~72% detection vs. a 32% baseline.",
      ],
    },
    {
      title: "Clampus",
      year: 2026,
      description: "A full-stack club and opportunity discovery platform for Texas A&M's 1,300+ student organizations, with AI features built on the Claude API and subscription billing through Stripe.",
      tags: ["Next.js", "TypeScript", "Supabase", "Stripe", "Claude API"],
      url: "https://clampus.com",
      links: [{ label: "clampus.com", url: "https://clampus.com" }],
      role: "Founder",
      dates: "May 2026 – Present",
      points: [
        "Built and deployed Clampus, a full-stack club and opportunity discovery platform for Texas A&M's 1,300+ student organizations, using Next.js, Supabase and TypeScript, deployed on Vercel.",
        "Integrated the Anthropic (Claude) API to ship AI features including a personalized club matcher, resume-boosting recommendations, essay assistance and automated research-outreach email drafting.",
        "Implemented subscription billing with Stripe, including checkout sessions, webhook-driven entitlement syncing, and tiered feature gating for both individual and organization-level plans.",
      ],
    },
    {
      title: "This website",
      year: 2026,
      description: "My personal site, written by hand in HTML, CSS and JavaScript. It has two themes you can switch between and no build step.",
      tags: ["HTML", "CSS", "JavaScript"],
      url: "",
      links: [{ label: "Source code", url: "https://github.com/KrishPokle/KrishPokle" }],
    },
  ],

  // ---------- Resume ----------

  education: [
    {
      degree: "B.S. Electrical Engineering, Minor in Mathematics",
      school: "Texas A&M University, College Station",
      dates: "Expected May 2028",
      note: "College of Engineering, Craig and Brown Honors. Cumulative GPA: 3.5",
    },
  ],

  leadership: [
    {
      role: "Service Committee",
      org: "PREP (Progressively Reaching Excellence in Professionalism)",
      dates: "Sep 2025 – May 2026",
      points: [
        "Coordinated with 10+ local organizations to plan and execute community service opportunities for members.",
        "Led a team of 50 members in organizing and completing service projects, managing logistics and volunteer scheduling.",
      ],
    },
    {
      role: "Member",
      org: "IEEE",
      dates: "Aug 2025 – Present",
      points: [
        "Participated in hands-on workshops on circuit design and embedded systems, attended a semiconductor industry summit, and collaborated with peers on technical design challenges.",
      ],
    },
  ],

  experience: [
    {
      role: "Official (contractor)",
      org: "USTA",
      dates: "Sep 2022 – Present",
      points: [
        "Supervised all aspects of play, ensuring all USTA regulations and ITA guidelines are met.",
        "Refereed over 50 tournaments, working an average of 20 hours per tournament.",
      ],
    },
  ],

  skills: [
    { group: "Languages", items: ["C", "Python", "C++", "Java", "TypeScript", "SQL"] },
    { group: "Hardware", items: ["KiCad", "Fusion 360", "Soldering", "3D printing"] },
    { group: "Software & tools", items: ["Next.js", "Supabase", "Stripe", "Vercel", "Git"] },
  ],

  // Your classes, grouped by school year and then by semester. On the
  // home page each year is a stage; in the Pokémon theme it "evolves"
  // as you scroll to it.
  //   stage     evolution name shown in the Pokémon theme
  //   art       which drawing: "egg", "small", "medium" or "large".
  //             An "egg" stage cracks as you scroll and hatches instead
  //             of evolving.
  //   image     optional picture to use instead of the drawing, e.g.
  //             "assets/evolution/charmander.png". Use a PNG with a
  //             transparent background so the silhouette effect works.
  //   upcoming  true for a year you haven't started yet (shown as a
  //             silhouette until you add its terms and remove this)
  //   terms     semesters. "status" is optional, e.g. "In progress".
  //   courses   code, name and credits (credit hours). Add resume: true
  //             to also list a course in the Coursework section of the
  //             resume page.
  //
  // A semester's status decides how its courses are marked: no status
  // = cleared, a status with "progress" in it = in progress, anything
  // else (like "Registered") = up next.
  coursework: [
    {
      year: "Freshman year",
      stage: "Egg",
      art: "egg",
      image: "assets/evolution/egg.png",
      terms: [
        {
          term: "Transfer credit",
          courses: [
            { code: "MATH 151", name: "Engineering Math I", credits: 4 },
            { code: "MATH 152", name: "Engineering Math II", credits: 4 },
            { code: "CSCE 110", name: "Programming I", credits: 4 },
            { code: "ECON 203", name: "Principles of Economics", credits: 3 },
            { code: "ENGL 104", name: "Composition & Rhetoric", credits: 3 },
            { code: "ENGL 203", name: "Writing About Literature", credits: 3 },
            { code: "ENGL 241", name: "Advanced Composition", credits: 3 },
            { code: "GEOG 201", name: "Intro to Human Geography", credits: 3 },
            { code: "HIST 104", name: "World History Since 1500", credits: 3 },
            { code: "HIST 105", name: "History of the U.S.", credits: 3 },
            { code: "HIST 106", name: "History of the U.S.", credits: 3 },
            { code: "PHYS 202", name: "College Physics", credits: 4 },
            { code: "PHYS 205", name: "Concepts of Physics", credits: 4 },
            { code: "PHYS 207", name: "Electricity & Magnetism for Engineers & Scientists", credits: 3 },
            { code: "PHYS 227", name: "Electricity & Magnetism Lab", credits: 1 },
            { code: "POLS 206", name: "American National Government", credits: 3 },
          ],
        },
        {
          term: "Fall 2025",
          courses: [
            { code: "CHEM 107", name: "General Chemistry for Engineers", credits: 3 },
            { code: "CHEM 117", name: "General Chemistry for Engineers Lab", credits: 1 },
            { code: "ENGR 102", name: "Engineering Lab I: Computation (Honors)", credits: 2 },
            { code: "FYEX 101", name: "Hullabaloo U", credits: 0 },
            { code: "MATH 251", name: "Engineering Math III", credits: 3 },
            { code: "POLS 207", name: "State & Local Government", credits: 3 },
            { code: "ENGR 181", name: "Engineering Honors Seminar I", credits: 1 },
          ],
        },
        {
          term: "Spring 2026",
          courses: [
            { code: "CSCE 120", name: "Program Design & Concepts", credits: 3, resume: true },
            { code: "ENGR 216", name: "Experimental Physics & Engineering Lab II: Mechanics (Honors)", credits: 2 },
            { code: "FILM 215", name: "Global Cinema", credits: 3 },
            { code: "MATH 308", name: "Differential Equations", credits: 3, resume: true },
            { code: "PHYS 206", name: "Newtonian Mechanics for Engineers & Scientists", credits: 3 },
          ],
        },
      ],
    },
    {
      year: "Sophomore year",
      stage: "Charmander",
      art: "small",
      image: "",
      terms: [
        {
          term: "Fall 2026",
          status: "In progress",
          courses: [
            { code: "ECEN 248", name: "Intro to Digital System Design", credits: 4, resume: true },
            { code: "ECEN 250", name: "Machine Learning", credits: 3, resume: true },
            { code: "ENGR 217", name: "Experimental Physics & Engineering Lab III: Electricity & Magnetism (Honors)", credits: 2 },
            { code: "MATH 311", name: "Topics in Applied Math I", credits: 3, resume: true },
            { code: "PHYS 222", name: "Modern Physics for Engineers", credits: 3 },
          ],
        },
        {
          term: "Spring 2027",
          status: "Registered",
          courses: [
            { code: "ECEN 214", name: "Electrical Circuit Theory", credits: 4, resume: true },
            { code: "ECEN 303", name: "Random Signals & Systems", credits: 3, resume: true },
            { code: "ECEN 350", name: "Computer Architecture & Design", credits: 4, resume: true },
            { code: "MATH 401", name: "Advanced Engineering Math", credits: 3, resume: true },
          ],
        },
      ],
    },
    {
      year: "Junior year",
      stage: "Charmeleon",
      art: "medium",
      image: "",
      upcoming: true,
      terms: [],
    },
    {
      year: "Senior year",
      stage: "Charizard",
      art: "large",
      image: "",
      upcoming: true,
      terms: [],
    },
  ],

  // Each subject gets a type, which sets its color in a course's entry
  // window. Any of the 18 type names works.
  courseTypes: {
    ECEN: "Electric",
    CSCE: "Steel",
    MATH: "Psychic",
    PHYS: "Fighting",
    CHEM: "Poison",
    ENGR: "Fire",
    ENGL: "Normal",
    HIST: "Ghost",
    POLS: "Flying",
    ECON: "Ground",
    GEOG: "Grass",
    FILM: "Fairy",
    FYEX: "Normal",
  },

  // ---------- Road trip ----------
  // The map at the top of Coursework: you drive from stop to stop, in
  // this order. lat and lon place the pin (right-click a spot on Google
  // Maps to copy them).
  //   icon        "school", "trophy", "clipboard" or "university"
  //   story       a sentence or two about the place
  //   via         optional [lat, lon] points the road passes through
  //               on the way from the previous stop
  //   coursework  true lists your semesters at this stop
  roadTrip: [
    {
      place: "Frisco",
      name: "Liberty High School",
      lat: 33.15,
      lon: -96.82,
      icon: "school",
      story: "I went to high school here, at Liberty High School.",
    },
    {
      place: "Plano",
      name: "Texas Slam",
      lat: 33.02,
      lon: -96.7,
      icon: "trophy",
      story: "I worked at the Texas Slam here.",
      via: [[33.1, -96.8], [33.05, -96.74]],
    },
    {
      place: "Dallas",
      name: "SMU",
      lat: 32.84,
      lon: -96.78,
      icon: "clipboard",
      story: "I worked as a site director at SMU.",
      via: [[32.95, -96.73], [32.89, -96.76]],
    },
    {
      place: "College Station",
      name: "Texas A&M University",
      lat: 30.61,
      lon: -96.34,
      icon: "university",
      story: "I'm studying electrical engineering here, and it's where all of my courses are.",
      // I-45 south to Madisonville, then Highway 21 west through Bryan.
      via: [[32.78, -96.8], [32.33, -96.62], [32.09, -96.47], [31.72, -96.16], [31.46, -96.06], [31.26, -95.98], [30.95, -95.91], [30.8, -96.15], [30.67, -96.37]],
      coursework: true,
    },
  ],

  // ---------- Blog ----------
  // Every post needs an entry here AND a file at blog/<slug>.html.
  // To write a new post, copy blog/_post-template.html.
  posts: [
    {
      slug: "hello-world",
      title: "Hello, world",
      date: "2026-10-29", // year-month-day
      summary: "Why I built this site from scratch, and how it works.",
    },
  ],
};
