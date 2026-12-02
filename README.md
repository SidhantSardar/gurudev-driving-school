# Shree Gurudev Motor Driving School, Shegaon: website

This folder is the finished website. Upload **everything inside it** to your Git repository and
publish it with GitHub Pages (or any static host). There is nothing to install or compile.

Live address used for link previews: https://www.sidhantsardar.com/gurudev-driving-school/

Search engines: hidden. The page is marked `noindex` and there is no sitemap. To let Google list it, run `python3 -E tools/build_site.py --show` and push.

## Publish on GitHub Pages

1. Create a new repository on GitHub and upload the contents of this folder to it
   (the `index.html` must sit at the top level of the repository).
2. In the repository: Settings, then Pages, then "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the site is live at `https://YOUR-NAME.github.io/REPO-NAME/`.
4. Tell the build that address once, so shared links show Kukade sir's photo:

       python3 -E tools/build_site.py --url https://YOUR-NAME.github.io/REPO-NAME/

   Then upload the rebuilt folder again. (Run this from the project folder, one level above `site/`.)

To check the preview after publishing, paste the link into a WhatsApp chat with yourself.
WhatsApp remembers old previews for a while, so add `?v=2` to the link if you changed the picture.

## What is inside

| Path | What it is |
| --- | --- |
| `index.html` | The whole site. Pages open by hash: `#about`, `#activities`, `#courses`, `#licence`, `#reviews`, `#contact` |
| `css/site.css` | Styles |
| `js/site.js` | Menu, sliders, language switch, quiz, enquiry form |
| `i18n/en.js` | English text, loaded only when a visitor switches to English |
| `fonts/` | Noto Sans Devanagari (variable, all weights), open licence |
| `images/` | Photos as WebP, plus `og-share.jpg`, the picture shown when the link is shared |
| `videos/` | Three short clips for the Activities page |
| `favicon.svg`, `apple-touch-icon.png`, `icon-*.png`, `site.webmanifest` | Browser and home-screen icons |
| `robots.txt`, `sitemap.xml`, `404.html`, `.nojekyll` | Housekeeping for search engines and GitHub Pages (no `sitemap.xml` while the site is hidden) |

## Changing the site

Do not edit the files in this folder by hand: they are generated, and the next build overwrites them.
Edit `index.html` in the project folder (one level up), then run:

    python3 -E tools/i18n.py extract     # after changing Marathi text; then add English in i18n/en.txt
    python3 -E tools/i18n.py build
    python3 -E tools/build_site.py       # rebuilds this folder

## Still to come from the school

- Kukade sir's video for the "your guide" section. The play button shows a "coming soon" note for now.
  When the clip arrives, put it in `videos/` and replace the `vframe` block in `index.html`.
- Fees are deliberately not shown anywhere. Every fee line asks the visitor to call.
