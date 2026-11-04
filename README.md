# Andrew Prakash — personal site

Static portfolio for [GitHub Pages](https://pages.github.com/), served from this repository’s `main` branch at the site root (`https://andrewprakash1.github.io`).

No build step. The page is `index.html` plus `css/`, `js/`, and a single content file.

## Edit the site

All copy, links, and project lists live in **`data.json`**. Change that file and refresh; you do not need to edit HTML for ordinary updates.

### What to change

| Field | Purpose |
| --- | --- |
| `person` | Name, headline, biography, focus areas, avatar, and skills |
| `socials` | GitHub, LinkedIn, X, and Substack links |
| `projects` | The five curated project worlds, evidence metrics, stack tags, and repository URLs |
| `advancements` | Hackathon and open-source entries, links, and gallery images |

Project `icon` values reference the inline SVG symbols in `index.html`. Routes use hashes such as `#projects`, `#project/onepass`, and `#about`, so project details can be linked directly.

The options screen stores day/night and motion preferences in local storage when available. Reduced-motion system preferences are respected by default.

## Preview locally

From the repository root:

```bash
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Enable GitHub Pages

1. Push (or merge) this site to the `main` branch.
2. In the GitHub repo: **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to `main` and the folder to `/ (root)`.
5. Save. The site is published at `https://andrewprakash1.github.io`.

## Layout

```text
index.html    page shell
data.json     all content
css/styles.css
js/main.js    loads data.json and renders the page
assets/img/   photos referenced from data.json
favicon.svg
```
