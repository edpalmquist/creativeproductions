# Creative Productions

The three main pages are `/`, `/about/` and `/contact/`. The logo links home. The homepage selects the full-width or portrait edit of the same silent reel.

The unlinked `/logo/` route shows the interlock studies from `src/identity/parallax/`. Anyone with the URL can view it. Favorites stay in the current browser. Append `#clouds` for the cloud studies or a study ID such as `#L2` to open an individual mark. Earlier H and J links still work.

The static Contact page includes a Netlify form named `contact`. Detection and notifications are managed in the Netlify dashboard. Without a detected form the page offers the provisional email address.

The About gallery mixes frames from the supplied footage with AI-generated illustrations of life on a set. Files named `reel-*` are direct frame grabs. Files named `enhanced-*` are AI restorations of scenes in the spots and may contain reconstructed details. Other photos are illustrations. Maintain the native dimensions and keep the full edit under 16 images. The gallery test checks the selected order in both copies of the loop.

## Editing

Use Node.js 22.12 or newer and run `npm ci` from the repository root. Edit the React pages in [src/site/](../src/site/). The gallery list lives in `Site.jsx` and refers to files in `public/stills/`. Run `npm run dev` for a local build and preview. Run `npm run test:site` to rebuild and check the Netlify output.

Netlify runs `node scripts/build-site.mjs` and publishes only `dist/site/`. The script copies selected web media from `site/` and `public/stills/`. The comparison assets stay out of the deployment. Use `npm run dev:studies` for the earlier Vite studies. To check everything, run `npm run build` followed by `node --test tests/*.test.mjs`.
