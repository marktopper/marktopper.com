# Mark Topper Diderichsen

Portfolio of developer tools, backend engineering and writing. Built with Node.js and served as static files. No runtime packages or external fonts.

## Local development

Use Node.js 22 or newer and Python 3 for the local server.

    npm ci
    npm run lint
    npm run build
    npm test
    npm run preview

Open http://127.0.0.1:4173 and rebuild after edits. The lint command checks JavaScript syntax. Tests inspect the built page.

Edit the introduction, articles and contact links in src/index.html. Edit projects and employment in build.mjs. The original Copenhagen drawing and three project illustrations are generated from src/art.mjs. Motion is optional and the content works without JavaScript.

## Deployment

Import this repository into a dedicated Vercel project. Use main for production. vercel.json specifies the build and dist output. No environment variables or custom domain are required.

## Layout mixer

Choose Mix layouts, select a section and compare A, B and C. Use the arrows to move between sections. Close with Escape or ×. The browser remembers selections on this device. Reset layouts restores all A choices and keeps the theme.

Copy mix link shares the seven choices and current light or dark theme. For example, /?mix=abcabca&theme=dark&edit=1 opens the controls. The letters correspond to Introduction, About, Projects, AI approach, Experience, Writing and Contact. A shared URL overrides saved settings for that view. No account or database is required.

About A lives inside the introduction. AI approach A puts notes underneath each project. Portrait layouts load Mark’s public GitHub avatar with a monogram fallback. The contact form opens a mailto draft locally. The default HTML works without scripting, while the mixer, manual theme toggle and slide controls require JavaScript.

For the optional browser regression check, install Chrome and make the Playwright package available to Node (for example with npm install --no-save --package-lock=false playwright). Start the local preview and run node tests/browser.cjs in another terminal. Pass an HTTPS site URL without a trailing slash as the argument to check production instead.
