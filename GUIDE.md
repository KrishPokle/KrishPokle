# Your website: how it works

A personal site in plain HTML, CSS and JavaScript. There are no frameworks and no build step, so every file is something a browser reads directly.

It has a home page (about, projects, writing, contact), a printable resume, a blog and a link-in-bio page, with two themes visitors can switch between: **Pokémon** (the default) and **Lavender**.

## See it on your computer

The simplest way is to double-click `index.html` and it opens in your browser.

To see it the way it'll work online, run a tiny local server from this folder:

```bash
python3 -m http.server
```

Then open http://localhost:8000. Refresh the page after each change you make.

## What's where

```
index.html            Home page
resume.html           Resume (with a button that downloads your PDF)
links.html            Link-in-bio page for Instagram, TikTok, etc.
blog/
  index.html          List of all posts
  hello-world.html    Your first post
  _post-template.html Copy this to write a new post
css/style.css         All the styling, including both themes
js/content.js         ← YOUR INFO. Edit this one.
js/main.js            Fills the pages in using content.js
js/theme.js           Remembers which theme a visitor picked
js/texas.js           Map data for the road trip (outline, roads, towns)
assets/               Images (favicon, your photo)
```

## Change your info

Open `js/content.js`. Your name, bio, links, projects, resume and blog list are all in there, and every page updates from it.

It's filled in from your resume. A few things you might still want to do:

- [ ] Add a `year` (and `dates`) for the solar-powered RC car
- [ ] Each semester, update `coursework`: change a term's `status` (or remove it once grades are in) and add next semester's classes
- [ ] Add a photo (see below)
- [ ] Write more blog posts

**Your resume PDF** is `assets/Krish-Pokle-Resume.pdf`, and the button on the resume page downloads it. When you update your resume, replace that file with the new PDF using the same name. It includes whatever contact details are in the PDF, so leave your phone number out of the web copy if you don't want it public.

**The resume page** reads `education`, `leadership`, `experience` and `skills`, any project that has `points` (bullet points), and the courses marked `resume: true`. On the home page, coursework is grouped by school year and then by semester (`terms`), with every course listed. In the Pokémon theme each year is an evolution stage (egg, then a flame that grows each year) that evolves when you scroll to it. A year marked `upcoming: true` stays a silhouette until you add its `terms` and remove that line. The `egg` stage is different: instead of evolving, it cracks as you scroll down to it, rocking as the crack spreads, and the top of the shell pops off once it's fully cracked. Scroll back up and it closes again.

**Using your own pictures for the stages:** put an image in `assets/evolution/` (e.g. `assets/evolution/charmander.png`) and set that stage's `image` to the path. It replaces the built-in drawing and still gets the silhouette and evolve effect. Use a PNG with a **transparent background**, or the silhouette will be a solid square. Official Pokémon artwork is copyrighted by Nintendo; using it is your call, and fan art you've drawn or commissioned is the safe option. Projects without `points` only show on the home page. Your phone number is left off on purpose, since public pages get scraped by spam bots.

**Adding a photo:** put it in `assets/` (e.g. `assets/me.jpg`), then set `photo: "assets/me.jpg"` in `content.js`. It replaces the initials circle on the links page.

### Road trip (top of Coursework)

The Coursework section opens with a map of Texas you drive around. It starts zoomed out on the whole state; press **Start the trip** and the camera zooms in and follows your car from stop to stop along the highways. Click a pin or a numbered stop to drive there, or use the arrow keys. Each stop shows a postcard, and visitors' visited stops get a green check, saved in their own browser.

The stops are `roadTrip` in `js/content.js`, in driving order:

- `place` and `name`, like "Dallas" and "SMU", plus a `story` sentence.
- `lat` and `lon` place the pin. Right-click a spot on Google Maps to copy them.
- `icon` is "school", "trophy", "clipboard" or "university".
- `via` (optional) is a list of `[lat, lon]` points the road passes through on the way from the previous stop, so the drive follows real highways.
- `coursework: true` lists your semesters on that stop's postcard; each one jumps to its courses below.

The map itself (state outline, highways, towns) is in `js/texas.js`.

Below the map, **Every course, by year** lists every class. Click one to open its details: type, semester, credits and status. A semester with no `status` counts as cleared; one with "progress" in its status is in progress; anything else (like "Registered") is up next. `courseTypes` in `content.js` sets each subject's type color.

## Write a blog post

1. Copy `blog/_post-template.html` and rename it, e.g. `blog/my-first-project.html`.
2. In the new file, change the title, description, date and heading (marked `CHANGE`).
3. Write your post inside `<div class="prose">`.
4. Add it to `posts` in `js/content.js` with the same slug:

   ```js
   { slug: "my-first-project", title: "My first project", date: "2026-11-05", summary: "One line about it." },
   ```

It'll then show up on the home page and the blog list.

## Change the look

The top of `css/style.css` has one block per theme. Each block is a list of variables like `--bg` (background), `--ink` (text) and `--accent`. Change a color there and the whole theme updates.

New visitors start on Pokémon. To change the default, reorder the list at the top of `js/theme.js`: the first theme is the default. To remove a theme, delete it from that list.

### The Pokémon theme

Your Pokédex number, category and types are in `pokedex` in `content.js`. Everything Pokémon-looking (the Pokédex header, the Poké Ball, the type badges) is drawn with CSS, not official artwork. Keep it that way: Pokémon sprites, artwork and logos are copyrighted by Nintendo, so don't add them to a public site. The footer credit line shows up automatically while the theme is on.

## How the pieces fit together

If you want to understand the code, read the files in this order:

1. **`js/theme.js`** runs first, before anything is drawn. It sets `<html data-theme="pokemon">` (or `lavender`).
2. **`css/style.css`** has a block for each `[data-theme="..."]` that sets the colors and fonts. Changing that one attribute restyles the whole site.
3. **`js/content.js`** defines one object, `SITE`, holding all your info.
4. **`js/main.js`** finds every element with a `data-render="..."` attribute (like `<ul data-render="projects">`) and fills it with HTML built from `SITE`. It also builds the header, footer and theme buttons.

Pages inside `blog/` have `data-root="../"` on their `<body>` so links still point to the right place from one folder down.

## Put it online (free, with GitHub Pages)

1. Merge this branch into `main` (or whichever branch you want to publish).
2. On GitHub, go to the repo's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. After a minute or two it's live at `https://krishpokle.github.io/KrishPokle/`.

If you'd rather have the shorter `https://krishpokle.github.io`, put these files in a repo named exactly `KrishPokle.github.io` instead.

> **Heads up:** this repo is named the same as your GitHub username, so GitHub shows its `README.md` on your profile page. That's why this guide is `GUIDE.md`. Add a `README.md` only if you want it on your profile.
