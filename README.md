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

Edit the introduction, featured article links and contact links in src/index.html. Edit the homepage project and employment summaries in build.mjs. The original Copenhagen drawing and three project illustrations are generated from src/art.mjs. Motion is optional and the content works without JavaScript.

## Deployment

Import this repository into a dedicated Vercel project. Use main for production. vercel.json specifies the build and dist output. No environment variables or custom domain are required.

## Layout mixer

[Review every page](https://marktopper-com-2027.vercel.app/?edit=1) or [start between the phones](https://marktopper-com-2027.vercel.app/?edit=1&fly=glide&mix=aefaaaaaaaaaaaa#apps). P01 is Home, P02 is Paper Flight and P03 is Copenhagen Airport. Page numbers follow the grouped directory, so include the page name when sending feedback. **Copy picks** gives you a checklist of codes, variant names and a link that reopens the mixer. **Copy mix link** hides the controls for a clean preview.

Add `?edit=1` to any page URL (or `&edit=1` with existing query parameters). The mixer and its launcher are hidden on ordinary visits. Pick a page, then use the numbered selector or arrows to choose a section. A through E change that section. Introduction also has F (Studio), G (Index) and H (Wave). Projects adds F (Stack), G (Grid) and H (Spread). Escape or × collapses it for this page. Settings are saved in this browser when you change a layout. New visitors and Reset layouts use About E and A everywhere else. Reset keeps the theme.

| Number | Applies to | A | B | C | D | E |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | Introduction | Harbor | Portrait | Type | Bridge | Mill |
| 02 | About | Inline | Essay | Principles | Letter | Profile |
| 03 | Projects | Gallery | Index | Cases | Prints | Feature |
| 04 | Experience | Rows | Carousel | Timeline | Badges | Ledger |
| 05 | Writing | List | Covers | Carousel | Sketch | Journal |
| 06 | Contact | Email | Form | Dock | Postcard | Links |
| 07 | Archive heading | Classic | Serif | Center | Inset | Compact |
| 08 | Collection and résumé | Classic | Compact | Serif | Panels | Wide |
| 09 | Detail page reading | Classic | Book | Narrow | Paper | Large |
| 10 | Archive footer | Classic | Columns | Center | Panel | Index |
| 11 | Journey | Orbit | Paper | Parade | Serif | Wide |
| 12 | Open source | Alpine | Print | Poster | Dusk | Wide |
| 13 | App screens | Orbit | Dawn | Stack | Stage | Split |
| 14 | Lettering | Alpine | Print | Center | Blue | Wide |
| 15 | Explorer | Orbit | Ink | Halo | Dial | Strip |
| 16 | Home paper flight | Glide | Weave | Loop | — | — |

Flight is off by default. On screens up to 600px tall, a home flight review opens with the compact **Mix layouts** button to keep the phones visible. The URL carries the optional `fly=glide`, `fly=weave` or `fly=loop` setting separately from the layout letters. Try 03F–H for expanding project previews and 13A–E to see the phones part during the flyby. On P02, F01–F05 jump between stops. **Fly on home** applies the active route to P01. Run `node tests/review.cjs` with the Chrome setup above.

Choices 07 through 10 are shared across matching pages. The page selector loads pages.json when the mixer opens. **Copy mix link** includes the current page, search filters, theme and all fifteen choices. For example, /?mix=dadddeaaaa&theme=dark&edit=1 opens with the bridge at night. Older seven-letter mixes drop the retired fourth slot and use default archive layouts. Older mixes with ten through fourteen letters retain their existing layouts and use A for new sections. A shared mix overrides saved settings for that view.

## Lettering and Explorer

Use `/?edit=1#type` for the [kinetic lettering study](https://x.com/javiiarchive/status/2129575896399196289) after Writing. The poster links to the full writing archive. Use `/?edit=1#explore` for the [project explorer](https://x.com/bogdan_qclay/status/2133890758469939503) after Experience. Its cover tiles link to seven projects. The final ring links to the project index in the center. Strip arranges the projects in rows.

The sequences play once when visible. Pause, skip or replay from the controls. Reduced motion and keyboard navigation expose the settled layouts. The links are ordinary HTML and the canvases are decorative. Project slugs and inline icons are in src/features.mjs. The thumbnails reuse the archive panoramas. No footage from either reference is served.

## App screens

Open `/?edit=1#apps` to compare five layouts. The rotating phones and changing horizon take inspiration from [this motion reference](https://x.com/javiiarchive/status/2124186287443693855). Choose a phone to open that image, or use Browse to start at the first one. Swipe, use the arrows or press the left and right arrow keys in the viewer. Escape returns to the gallery. Manual navigation pauses rotation. Reduced motion keeps the same controls without autoplay.

The gallery uses the existing public images, captions and project links. In src/apps.mjs, features selects each project's image indexes from content/examples.json and supplies the work context. Devices maps six previews to those gallery positions and their CSS crops. Keep the original frames intact in the viewer, distinguish backend work from screen design and run the gallery checks after changing the selection.

## Open source

The illustrated story before Selected work is based on the [open-source vignette reference](https://x.com/javiiarchive/status/2048677546632351853). Open `/?edit=1#source` to compare its five layouts. Hover, tap or activate “open source” with the keyboard to see the year. Escape closes the note. Each badge opens a project that used that technology. The landscape is original SVG artwork. Reduced motion keeps the date and project links available without the zoom, staged reveal or scrolling portrait.

## Interactive project previews

Open [03 · Projects](https://marktopper-com-2027.vercel.app/?edit=1&mix=aefaaaaaaaaaaaa#work) to compare Stack, Grid and Spread. The stacked layout keeps a project index beside the previews on large screens. Grid pairs tilted windows. Spread alternates larger windows with project summaries. The staged reveal and pointer interaction take inspiration from [Nexvyn](https://nexvyn.dev/).

Hold the pointer over a preview to expand it. Move vertically to explore the screenshot. Keyboard users can focus a preview, use ↑ and ↓ to pan and press Enter to visit the project. On touchscreens, scrolling opens previews and one tap follows the link. Reduced motion shows the expanded images without the automatic movement.

The full-page screenshots in public/previews come from [Outcall](https://www.outcall.dev/), [AutoAgents](https://autoagents.dev/) and [AutoSkills](https://autoskills.dev/). The Copenhagen Airport card uses the existing public app screenshots. Edit the selection, illustrations and captions in src/previews.mjs. Only F–H request the additional screenshot files. Run node tests/previews.cjs with the browser setup below.

## Code in motion

The Journey section follows Experience on the homepage. Open `/?edit=1#journey` to compare its five layouts. Move across the lettering or activate the word by touch, Enter or Space to replay it. The shapes stop when the section is offscreen. The pause button controls the orbit. With reduced motion, only the letter colors change on activation. The ride links to its separate public Vercel deployment. Career chapters open the local archive.

The lettering and orbit take inspiration from [Javi’s motion study](https://x.com/javiiarchive/status/2046879893980365197). The artwork and interactions are generated here. No video or external animation library is required.

About A keeps the introduction inline. About E also displays the profile using the public portrait from marktopper.com. All Contact layouts include GitHub, LinkedIn, Toptal and X. The contact form opens a mailto draft locally. The default HTML works without scripting, while the mixer, manual theme toggle and slide controls require JavaScript. Harbor, Bridge, Mill, Studio and Wave have day, night and still versions generated in src/art.mjs and src/intro-art.mjs. The scene control switches to still artwork. The system reduced-motion preference also selects the still version.

For the optional browser regression check, install Chrome and make the Playwright package available to Node (for example with npm install --no-save --package-lock=false playwright). Start the local preview and run node tests/browser.cjs, node tests/journey.cjs, node tests/source.cjs, node tests/apps.cjs and node tests/features.cjs in another terminal. Pass an HTTPS site URL without a trailing slash as the argument to check production instead.

## Portfolio archive

The 2027 site includes a snapshot of the public marktopper.com catalog from December 2026. Project records, articles, milestones, career chapters, employment, packages and captions live in content/. Keep slugs stable and retain individual and Ulties team credits. Use Markdown in article bodies. The static build renders Markdown with raw HTML disabled and copies public/ into dist/. Only add assets approved for publication.

The home page highlights selected entries. The searchable /projects/ and /blog/ indexes, /achievements/, /ride/, /open-source/, /security-work/ and /resume/ work independently of the original site. Links to the original ride and project experiences preserve access to the interactive versions. The résumé PDF is a snapshot. Replace it when revising the public résumé. Review the origin in src/archive.mjs before moving the RSS feed and sitemap to another domain.

Run npm ci, npm run build, npm run lint and npm test after content changes. The archive checks compare published records with index links, detail pages, article text, project details, assets and the sitemap.

## Copenhagen Airport

Only [Copenhagen Airport](https://marktopper-com-2027.vercel.app/projects/copenhagen-airport/) has a custom project page. The 18-second silent film takes inspiration from [Anton Osika’s app trailer](https://x.com/antonosika/status/2133563301040963760). Its phone, light and camera movement are rendered locally. The film and the walkthrough use the five existing CPH screenshots in content/examples.json. The flight is an example from those images.

Use the film slider or arrow keys to seek, and Escape to close. In the walkthrough, swipe, choose a dot or use the arrow keys to change screens. Reduced motion uses stills with cuts. All five images and captions remain available without JavaScript. Run node tests/cph.cjs against the preview with the browser setup above.

## Paper flight

[Paper flight](https://marktopper-com-2027.vercel.app/flight/) is an unlisted, standalone experiment. The existing public/ copy step serves public/flight/ directly. It shares the portfolio’s app screenshots and monogram. It has its own styling, scripts, theme and route selector, with no writes to portfolio preferences. The page is listed in the review picker and excluded from the sitemap.

The paper plane takes inspiration from [Ben Breslow’s scroll interaction](https://benbreslow.dev/). Its folds are SVG, and the sky and coast are original AI-generated illustrations. The plane and screen positions come from the same route calculation, using the measured dimensions of each project. Scroll either way or start Play flight. Select Glide, Weave or Loop to compare routes at the current position. Append `?route=weave` or `?route=loop` for direct links. Wheel, touch or navigation interrupts playback. Reduced motion keeps a static gallery. Run `node tests/flight.cjs` with the Chrome setup above.
