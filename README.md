# Andrew Prakash — personal site

Static academic homepage for [GitHub Pages](https://pages.github.com/), served from `main` at `https://andrewprakash1.github.io`.

Plain HTML / CSS / JS. No build step. Dark theme is the default (reddish-black); light mode is available via the header toggle.

## Layout

```text
index.html          home — bio, news, research/projects/writing teasers
research.html       research interests
projects.html       selected projects (numbers from public READMEs)
writing.html        Substack posts
css/main.css
js/site.js          theme + mobile nav
assets/img/profile.jpg   monochrome portrait (placeholder until final photo)
assets/Andrew_Prakash_CV.pdf   optional CV
favicon.svg
.nojekyll
```

## Preview locally

```bash
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Photo

Replace `assets/img/profile.jpg` with a black-and-white portrait. The hero styles it as a monochrome photo slot.

## CV

Place a PDF at `assets/Andrew_Prakash_CV.pdf` when ready. Until then the CV links 404 on purpose.
