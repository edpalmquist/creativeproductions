# Creative Productions

The complete reviewed website is in [site/](../site/). Netlify rebuilds the two pages from source and publishes only this folder, as configured in `netlify.toml`. Open `index.html` for the logo layout or `With grid.html` for the gallery. Both use the same silent 1080p reel.

The form creates a local draft. Email delivery is not connected.

## Editing

Use Node.js 22.12 or newer and run `npm ci` from the repository root. Edit the React components in `src/` and the client selection in `src/client/`. Run `node scripts/build-site.mjs` to refresh both HTML files in `site/` with the existing web media. Keep the media alongside the HTML.

The original Vite development and build commands still produce the earlier design studies. Use `npm run build` before running `node --test tests/*.test.mjs` to check those as well.
