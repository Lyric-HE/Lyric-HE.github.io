# Personal site — Question 2

This folder is the complete static site that is published with GitHub Pages.
It is plain HTML, CSS and JavaScript: no framework, no build step, no external
CDN, so it works both from a local file and from GitHub's servers.

```
site/
├── index.html            the single page (hero, about, skills, coursework, contact)
├── assets/
│   ├── css/style.css     all styling (custom properties, grid, flexbox, dark theme)
│   ├── js/main.js        theme switch, mobile menu, scroll reveal, active nav link
│   └── favicon.svg       SVG favicon (initials)
├── .nojekyll             tells GitHub Pages not to run Jekyll on this folder
└── README.md             this file
```

## Preview locally

Open `index.html` directly in a browser — it works from `file://` because there
are no `fetch()` calls. For a more realistic check (and for the browser
developer-tools part of the analysis) serve it over HTTP:

```powershell
cd Question2\site
python -m http.server 8000
# then open http://localhost:8000/
```

## Before publishing

Replace every placeholder marked with an HTML comment, e.g.
`<!-- REPLACE: full name -->`. Search `index.html` for `REPLACE` and update:

- full name (browser title, header, hero, footer);
- initials in `assets/favicon.svg` and the header mark;
- student ID (only if you want it public);
- email address and GitHub profile URL in the contact section;
- the degree programme and the introduction paragraph.

## Publishing

See `../DEPLOY_GUIDE.md` for the click-by-click GitHub Pages walkthrough.
The short version: create a public repository named `<your-username>.github.io`,
upload the **contents of this folder** to the repository root, then enable
Pages under Settings → Pages (branch `main`, folder `/ (root)`).
