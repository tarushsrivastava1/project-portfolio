# My Portfolio — The Newspaper Edition

A project showcase laid out like a newspaper. Your name is the masthead, the "From the Editor"
column is your about-me, and each project is a story. Hover a story and it darkens; click it and
the page turns to that project's own page. Plain HTML, CSS and JavaScript — no build step,
ready for GitHub Pages.

## Folder layout

```
index.html          ← front page (masthead, editor's column, stories)
css/style.css       ← all styling (colours and fonts at the top)
js/projects.js      ← YOUR PROJECT LIST — edit this to change the stories
js/main.js          ← prints the stories onto the front page (no need to touch)
js/turn.js          ← the page-turn effect (no need to touch)
projects/*.html     ← one inside page per project
images/             ← put screenshots here
```

## Publish on GitHub Pages

1. Create a new repository named **`your-username.github.io`** (the site will be at
   `https://your-username.github.io`). Any other name works too — the site is then at
   `https://your-username.github.io/repo-name`.
2. Upload everything inside this folder (on GitHub: **Add file → Upload files**), keeping
   `index.html` at the top level.
3. **Settings → Pages** → *Deploy from a branch* → `main` and `/ (root)` → **Save**.
4. Give it a minute or two, then visit your URL.

## Make it yours

- **Your name / masthead:** search the files for "Your Name" (it appears on every page).
- **About me:** edit the "From the Editor" column in `index.html`.
- **Links:** replace `your-username`, `your-profile` and `you@example.com`.
- **Motto & price:** the little lines above the masthead in `index.html`.

## Add a project (a new story)

1. Copy a page in `projects/`, e.g. to `projects/weather-app.html`, and write the story.
   Update the "Page N" in its top bar and the "Next story" link at the bottom.
2. Add an entry to `js/projects.js`:
   ```js
   {
     headline: "Local App Predicts Rain, Saves Picnics",
     deck: "A tiny weather app that tells you whether to bring an umbrella.",
     summary: "The opening paragraph shown on the front page.",
     tags: ["JavaScript", "API"],
     page: "projects/weather-app.html",
     image: "images/weather-app.png",   // or "" for a dotted placeholder
     caption: "The app on a rainy Tuesday.",
     size: "normal"                      // "lead", "wide" or "normal"
   },
   ```
   The **first** project in the list is the lead story — put your best one there.
   "Continued on Page N" numbers update automatically from the order.

## Screenshots

Put images in `images/`. They're printed in black and white to look like newsprint.
- Front page: set `image:` in `js/projects.js`.
- Project page: replace the `<div class="halftone">…</div>` placeholder inside the figure with
  `<img src="../images/your-file.png" alt="What the screenshot shows">`.

## The page turn

Any link with `data-turn="forward"` turns the page forward; `data-turn="back"` turns it back.
People who have "reduce motion" switched on in their device settings get a normal page change instead.
