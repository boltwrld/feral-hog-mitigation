# Feral Hog Mitigation

A working, responsive version of Caden's approved HumaniTech VIP mockup. Built with plain HTML, CSS, and JavaScript, without a package installation or build step.

## Publish with GitHub Pages

This project includes `.github/workflows/pages.yml`. Once Pages is enabled, pushing to `main` publishes the contents of `dist/` automatically.

1. Create a GitHub repository named `feral-hog-mitigation`. A public repository supports Pages on GitHub Free.
2. Upload this project's contents to the repository root, including `.github/`, `dist/`, the README, and the local launchers. Do not upload only the ZIP or place the whole project inside another folder.
3. Open the repository's **Settings > Pages**.
4. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. Open **Actions > Deploy website to GitHub Pages**. Run the workflow on `main` if it has not already started. If a run failed before Pages was enabled, rerun it.
6. When the deployment succeeds, open the website link shown in the deployment summary or Pages settings.

Future edits committed to `main` publish automatically. All site assets use relative paths so they work under a repository URL. The live website is publicly accessible through Pages.

If you prefer Git commands after creating the empty repository, open a terminal in this extracted project folder and run the following. Replace `YOUR-USERNAME` with your GitHub username:

```sh
git init -b main
git add .
git commit -m "Add feral hog mitigation website"
git remote add origin https://github.com/YOUR-USERNAME/feral-hog-mitigation.git
git push -u origin main
```

GitHub Desktop can publish this folder as a repository too. Keep `.github/workflows/pages.yml` included when uploading because it controls deployment.

Official setup guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Run it locally

Extract the entire ZIP first. The website does not require ChatGPT, an account, Node.js, a build step, or a paid hosting service.

With Python 3 installed:

- **Windows:** double-click `Start-Website.bat`.
- **Mac:** double-click `Start-Website.command`. If your Mac prevents it from opening, open Terminal in this folder and run `python3 serve.py`.
- **Linux:** open a terminal in this folder and run `python3 serve.py`.

The launcher opens your browser automatically, usually at `http://127.0.0.1:8000/`. If that port is busy, it chooses a free port and prints the address. Keep the terminal window open while using the site. Press Ctrl+C to stop it. The server accepts connections only from this computer.

Alternatively, open the extracted project folder in VS Code and use Live Server on `dist/index.html`. Or run this command from the project folder:

```sh
python3 -m http.server 8000 --directory dist
```

Then open `http://localhost:8000`. Use a local server rather than double-clicking the HTML file: the JavaScript files use ES modules.

The text, fonts, images, and persona content are stored locally. Interactive ArcGIS maps and external resources still need internet access. Editing and running this copy does not update any previously hosted copy.

## Where to edit

| File | Purpose |
| --- | --- |
| `.github/workflows/pages.yml` | Automatic GitHub Pages publishing from `main` |
| `serve.py` | Local server with automatic browser opening |
| `Start-Website.command` / `Start-Website.bat` | Mac and Windows launchers |
| `dist/index.html` | Header, navigation, Home copy, Maps, Resources, and the page containers |
| `dist/styles.css` | Afacad fonts, colors, rounded cards, spacing, desktop and mobile layouts |
| `dist/app.js` | Page navigation, persona selection, journey expansion, lazy-loaded maps and fallback |
| `dist/personas.js` | All three personas and fifteen journey stages from the supplied research |
| `dist/assets/` | Self-hosted fonts, photograph, map thumbnails, wave pattern, and research PDF |

The four pages use hash routes (`#home`, `#maps`, `#personas`, and `#resources`) so they work on ordinary static hosting. Persona selections can be linked directly, for example `#personas?person=sarah`. The assistance shortcut is `#resources?section=local-assistance`.

## Design decisions carried forward

- Afacad for headings; Afacad Flux for body text and navigation. Actual font files are self-hosted, with regular and semibold weights.
- White background, gray rounded panels, sage buttons, pill navigation, and subtle wave backgrounds for the maps.
- Full Home information spread vertically, with five activity signs and all six impact categories.
- Both maps share one page. “Find your next step” is on Resources.
- No footer branding or Sources footer link.
- One selected persona and journey at a time. Full persona information and journey details expand in place, including keyboard support.
- No em dashes in page copy or the included research PDF. Preserve this punctuation preference when editing.

## Maps

The page loads the official ArcGIS embedded-map component only when a map becomes visible. It uses the following public web map IDs without an API key:

- Distribution and habitat: `54a8aa12ea7c402dbc27a23f0cf78153`
- Individual sightings and habitat: `3821594432284013813e48125f4b4c58`

ArcGIS requires an internet connection, access to its CDN and layer services, and browser WebGL2 graphics support. Map ownership, public access, and data availability remain controlled by their original publishers. If graphics support or the map library is unavailable, the page displays a small source preview and keeps its direct ArcGIS link visible. It never substitutes invented map data.

Documentation: https://developers.arcgis.com/javascript/latest/references/embeddable-components/components/arcgis-embedded-map/

Map thumbnails are the original 200 × 133 px ArcGIS item previews and are only used as small fallback illustrations. They may lag the latest source-map edits. The map centers on Georgia, with the source layer definitions preserved. Recorded sightings are not a census or density estimate, and the habitat overlay is not a validated risk score.

## Research and reporting scope

The personas and journeys are explicitly preliminary, illustrative research, not validated interview findings. Their full document is included in `dist/assets/personas-journeys.pdf`, with em dashes replaced by ordinary hyphens for this website copy. Proposed intake dashboards, request tracking, assignments, and analytics are research opportunities; this version does not claim to implement them.

Sighting reports open the existing Squeal on Pigs form. Phone numbers use `tel:` links and the Agriculture email uses `mailto:`. This version does not collect personal data, submit reports itself, schedule providers, or promise service.

## Content and asset references

- Hog facts and impacts: the supplied *Feral Hog Mitigation Final Info.pdf*, pages 7–10, citing Michael T. Mengak's *Georgia Landowners' Guide to Wild Pig Management* (2020).
- Personas: the supplied *feral_hog_mitigation_personas_journey_maps.pdf*.
- Resource providers: https://www.gacd.us/feral-hog-control-services, https://georgiawildlife.com/feralhogs, https://squealonpigs.com/us-online-form/, https://agr.georgia.gov/feral-hogs.
- Hero photograph: Steve Hillebrand / USFWS, public domain. Feral hogs at Lower Suwannee National Wildlife Refuge, Florida. https://www.fws.gov/media/feral-hogs-floridas-lower-suwannee-national-wildlife-refuge-0. The image is illustrative; it is not presented as a Georgia sighting.
- Afacad and Afacad Flux: Google Fonts, SIL Open Font License. License files are included alongside the fonts.

## Hosting

This package runs independently on your computer. It contains no ChatGPT hosting configuration or sign-in integration. You can also publish the contents of `dist/` on any static host later. No environment variables, API keys, or database are needed.
