# Rohan Bansal · Portfolio

A static, single-page portfolio site. Plain HTML, CSS and JavaScript, no build step, ready for GitHub Pages.

## Files

```
index.html               all page content
assets/css/style.css     styles (colors and fonts are set at the top in :root)
assets/js/main.js        copy buttons, project carousel, drawn illustrations
assets/img/              screenshots, favicon, social preview image (og.jpg)
assets/Rohan_Bansal_CV.pdf   linked from the "Resume" button
.nojekyll                tells GitHub Pages to serve the files as they are
```

## Deploy on GitHub Pages

1. Create a new repository on GitHub.
   - Name it `Rohan-1208.github.io` to get the site at `https://rohan-1208.github.io/`.
   - Any other name (for example `portfolio`) gives `https://rohan-1208.github.io/portfolio/`.
2. Upload everything in this folder to the root of the repository, including the hidden `.nojekyll` file.
   With git:
   ```bash
   git init
   git add .
   git commit -m "Portfolio site"
   git branch -M main
   git remote add origin https://github.com/Rohan-1208/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, branch `main`, folder `/ (root)`, and save.
4. Wait a minute or two, then open the address shown on that page.

## After deploying

- **Link previews:** in `index.html`, change `content="assets/img/og.jpg"` in the `og:image` tag to the full address, for example `https://rohan-1208.github.io/assets/img/og.jpg`. WhatsApp and LinkedIn need a full URL to show the preview image.
- **Custom domain (optional):** add it under Settings → Pages → Custom domain.

## Common edits

- **Text:** everything is in `index.html`, in the order it appears on the page.
- **Add a photo:** save it as `assets/img/rohan.jpg` (portrait, about 800×1000). In `index.html`, find `<figure class="portrait"` and replace the `<canvas …>` and `<div class="mono" …>RB</div>` lines with:
  ```html
  <img src="assets/img/rohan.jpg" alt="Rohan Bansal" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1)">
  ```
- **Pause on Google Play:** add a link in the Pause case file next to the chips, copying the `Live site ↗` button from another case.
- **New project:** copy one `<article class="card">` in the carousel and one `<article class="case">` in the case files, and keep the `href="#case-…"` and `id="case-…"` names matching.
- **Colors and fonts:** change the variables in `:root` at the top of `style.css`.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
