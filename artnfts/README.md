# ArtOcean — GitHub Pages NFT Gallery

A clean, customizable gallery for your PNG, JPG, GIF, and MP4/WebM NFTs. No backend. Just host on GitHub Pages.

## Quick start

1. **Create a new repo** on GitHub, e.g. `artocean`.
2. **Upload these files** to the repo (drag-and-drop the ZIP contents).
3. Open `app.js` and set `CONFIG.github.owner` to your GitHub username (and adjust `repo` if you chose a different name).
4. Commit to `main`.
5. **Enable GitHub Pages:** Settings → Pages → Build and deployment → Deploy from branch → Branch: `main` (root).
6. Your site will be live at `https://YOUR_USERNAME.github.io/artocean/` (or at `https://YOUR_USERNAME.github.io/` if you use a special repo named `YOUR_USERNAME.github.io`).

## Uploading NFTs

- Put image/video files into the `/media` folder via GitHub's "Upload files".
- Supported types: PNG, JPG, JPEG, GIF, MP4, WEBM.
- The gallery loads files automatically from `/media` using the GitHub API.

## OpenSea link

- Open the site, click **Settings**, and set your **OpenSea collection slug** (e.g., `my-art-collection`). The top-right button will link to `https://opensea.io/collection/YOUR-SLUG`.

## Customize background & theme

- Click **Settings** on the site to choose **light/dark/auto**.
- Set a **solid color**, pick a **gradient preset**, or paste a **background image URL**. Preferences are saved to your browser.

## Contact links

- Add your email, Twitter/X, and Instagram in **Settings**. They appear in the **Contact** section.

## Local development

You can test locally by opening `index.html` in your browser. Some browsers restrict `fetch` of local files; use a simple server (e.g., Python `python3 -m http.server`) if needed.

## Notes

- This is a static site; there is **no wallet connection** or on-chain actions here.
- For per-item OpenSea links, you can add them later by extending `app.js` with a small mapping (filename → token URL).
