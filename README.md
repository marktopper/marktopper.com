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

Edit the introduction, featured article links and contact links in src/index.html. The home project grid lives in src/previews.mjs and employment summaries live in build.mjs. src/intro-art.mjs draws the Studio illustration in light and dark palettes.

## Deployment

Import this repository into a dedicated Vercel project. Use main for production. vercel.json specifies the build and dist output. No environment variables or custom domain are required.

## Entrance animations

Page content animates once per visit as each element comes into view. The shared observer in public/entrances.js waits for the destination on direct links and skips content passed during fast scrolling. Use the same observer for new page entrances. Without JavaScript, Intersection Observer or motion enabled, the content stays readable. Explicit replay, hover and playback controls remain independent. Run `node tests/entrances.cjs` against the preview with the browser setup below.

## Layout mixer

[Review every page](https://marktopper-com-2027.vercel.app/?edit=1) or [start between the phones](https://marktopper-com-2027.vercel.app/?edit=1&fly=glide&mix=fegaddaaaaaafaab#apps). P01 is Home, P02 is Paper Flight and P03 is Copenhagen Airport. Page numbers follow the grouped directory, so include the page name when sending feedback. **Copy picks** gives you a checklist of codes, variant names and a link that reopens the mixer. **Copy mix link** hides the controls for a clean preview.

Open `?edit=1` for the page and section selectors. The selector and arrows skip settled sections. Where only one section remains, its numbered button jumps directly to it. Pick a letter to preview a variation and use × or Escape to collapse the mixer. Regular visits hide the controls.

P01 keeps Mark's selections in both static HTML and shared previews. These sections remain on the page and in the full **Copy picks** summary. Only **13 · App screens** is still in the home section selector. **16 · Paper flight** has its own control.

| Code | Section | Selection |
| --- | --- | --- |
| 01F | Introduction | Studio |
| 02E | About | Profile |
| 12A | Open source | Alpine |
| 03G | Projects | Grid |
| 04A | Experience | Rows |
| 15A | Explorer | Orbit |
| 11A | Journey | Orbit |
| 05D | Writing | Sketch |
| 14A | Lettering | Alpine |
| 06D | Contact | Postcard |

**17B · Capsule** and **18W · Kiln** are settled across the portfolio. Earlier links with explicit header or logo variants still work. Regular visits and Reset use Capsule and Kiln.

[13 · App screens](https://marktopper-com-2027.vercel.app/?edit=1#apps) defaults to A Orbit, which moves desktop screenshots and phones around the same globe. Compare B Dawn, C Stack, D Stage and E Split, or pair desktop and phone screenshots with F Laptop, G Studio and H Layers. Copenhagen Airport has independent project choices, even for section numbers already decided on Home.

The archive has separate A–E choices for 07 Heading, 08 Collection, 09 Reading and 10 Footer. The mix URL stores sections 01 through 15 in order and appends the header letter. Older links retain available choices and use the selected layout where alternatives have retired. Reset restores the defaults and retains the current theme.

[19 · Flying object](https://marktopper-com-2027.vercel.app/flight/?edit=1) is independent of route 16. Use the illustrated button beside the logo on P02, or the row of thumbnails in the [homepage mixer](https://marktopper-com-2027.vercel.app/?edit=1&fly=glide#apps). Selecting a flyer with flight off starts Glide. Copy picks includes both codes. Reset restores the paper plane and switches the home flight off.

| Code | Object | Preview |
| --- | --- | --- |
| 19A | Paper plane | [Plane](https://marktopper-com-2027.vercel.app/flight/?edit=1) |
| 19B | Rocket | [Rocket](https://marktopper-com-2027.vercel.app/flight/?edit=1&flyer=rocket) |
| 19C | Hummingbird | [Bird](https://marktopper-com-2027.vercel.app/flight/?edit=1&flyer=bird) |
| 19D | Shooting star | [Star](https://marktopper-com-2027.vercel.app/flight/?edit=1&flyer=star) |
| 19E | Koi | [Koi](https://marktopper-com-2027.vercel.app/flight/?edit=1&flyer=koi) |
| 19F | Pixel cursor | [Cursor](https://marktopper-com-2027.vercel.app/flight/?edit=1&flyer=cursor) |

Paper flight (16) defaults to off. The URL carries `fly=glide`, `fly=weave` or `fly=loop` separately. On screens up to 600px tall, a home flight review opens with the compact **Mix layouts** button. P02 has stops F01–F05 and **Fly on home** applies its route to P01. Run `node tests/review.cjs` and `node tests/flyers.cjs` with the Chrome setup below.

## Lettering and Explorer

Use `/?edit=1#type` for the [kinetic lettering study](https://x.com/javiiarchive/status/2129575896399196289) after Writing. The poster links to the full writing archive. Use `/?edit=1#explore` for the [project explorer](https://x.com/bogdan_qclay/status/2133890758469939503) after Experience. Its cover tiles link to seven projects. The final ring links to the project index in the center.

The intros play once when visible. The final project ring orbits continuously while visible. Hover, focus or pause to hold it still. Pause, skip or replay from the controls. Reduced motion and keyboard navigation expose the settled layouts. The links are ordinary HTML and the canvases are decorative. Project slugs and inline icons are in src/features.mjs. The thumbnails reuse the archive panoramas. No footage from either reference is served.

## App screens

Open `/?edit=1#apps` to compare eight layouts. The rotating phones and changing horizon take inspiration from [this motion reference](https://x.com/javiiarchive/status/2124186287443693855). Choose a device to open its image, or use Browse to start at the first one. Swipe, use the arrows or press the left and right arrow keys in the viewer. Escape returns to the gallery. Manual navigation pauses rotation. Reduced motion keeps the same controls without autoplay.

The gallery uses the existing public images, captions and project links. Orbit and layouts F–H extend the viewer from 12 to 15 screenshots with Outcall, AutoAgents and AutoSkills. In src/apps.mjs, features selects each project's image indexes from content/examples.json and supplies the work context. The devices list interleaves three desktop previews with six phones for Orbit. The other layouts use the same six phones and F–H keep a separate desktop display. Keep the original frames intact in the viewer, distinguish backend work from screen design and run the gallery checks after changing the selection.

## Open source

The illustrated story before Selected work is based on the [open-source vignette reference](https://x.com/javiiarchive/status/2048677546632351853). Open `/?edit=1#source` to review the selected layout. Hover, tap or activate “open source” with the keyboard to see the year. Escape closes the note. Each badge opens a project that used that technology. The landscape is original SVG artwork. Reduced motion keeps the date and project links available without the zoom, staged reveal or scrolling portrait.

## Interactive project previews

Open [03G · Projects](https://marktopper-com-2027.vercel.app/?edit=1#work) for the responsive two-column grid.

Hold the pointer over a preview to expand it. Move vertically to explore the screenshot. Keyboard users can focus a preview, use ↑ and ↓ to pan and press Enter to visit the project. On touchscreens, scrolling opens previews and one tap follows the link. Reduced motion shows the expanded images without the automatic movement.

The full-page screenshots in public/previews come from [Outcall](https://www.outcall.dev/), [AutoAgents](https://autoagents.dev/) and [AutoSkills](https://autoskills.dev/). The Copenhagen Airport card uses the existing public app screenshots. Edit the selection, illustrations and captions in src/previews.mjs. The grid lazy-loads the screenshots. Gallery layouts 13F–H reuse the three desktop images. Run node tests/previews.cjs with the browser setup below.

## Code in motion

The Journey section follows Experience on the homepage. Open `/?edit=1#journey` to review the selected layout. Move across the lettering or activate the word by touch, Enter or Space to replay it. The shapes stop when the section is offscreen. The pause button controls the orbit. With reduced motion, only the letter colors change on activation. The ride links to its separate public Vercel deployment. Career chapters open the local archive.

The lettering and orbit take inspiration from [Javi’s motion study](https://x.com/javiiarchive/status/2046879893980365197). The artwork and interactions are generated here. No video or external animation library is required.

The profile uses the public portrait from marktopper.com. Contact includes GitHub, LinkedIn, Toptal and X.

For the optional browser regression check, install Chrome and make the Playwright package available to Node (for example with npm install --no-save --package-lock=false playwright). Start the local preview and run node tests/browser.cjs, node tests/journey.cjs, node tests/source.cjs, node tests/apps.cjs and node tests/features.cjs in another terminal. Pass an HTTPS site URL without a trailing slash as the argument to check production instead.

## Portfolio archive

The 2027 site includes a snapshot of the public marktopper.com catalog from December 2026. Project records, articles, milestones, career chapters, employment, packages and captions live in content/. Keep slugs stable and retain individual and Ulties team credits. Use Markdown in article bodies. The static build renders Markdown with raw HTML disabled and copies public/ into dist/. Only add assets approved for publication.

The home page highlights selected entries. The searchable /projects/ and /blog/ indexes, /achievements/, /ride/, /open-source/, /security-work/ and /resume/ work independently of the original site. Links to the original ride and project experiences preserve access to the interactive versions. The résumé PDF is a snapshot. Replace it when revising the public résumé. Review the origin in src/archive.mjs before moving the RSS feed and sitemap to another domain.

Run npm ci, npm run build, npm run lint and npm test after content changes. The archive checks compare published records with index links, detail pages, article text, project details, assets and the sitemap.

## Copenhagen Airport

Only [Copenhagen Airport](https://marktopper-com-2027.vercel.app/projects/copenhagen-airport/) has a custom project page. The 18-second silent film takes inspiration from [Anton Osika’s app trailer](https://x.com/antonosika/status/2133563301040963760). Its phone, light and camera movement are rendered locally. The film and the walkthrough use the five existing CPH screenshots in content/examples.json. The flight is an example from those images.

[Compare P03 sections](https://marktopper-com-2027.vercel.app/projects/copenhagen-airport/?edit=1&case=aaaaa#role). The five letters of `case` correspond to these rows in order. Settings stay independent of P01.

| Section | A | B | C |
| --- | --- | --- | --- |
| 12 Engineering | Badges | Board | Notes |
| 13 App tour | Fan | Stage | Strip |
| 15 Systems | Orbit | Grid | Rail |
| 11 Journey | Poster | Pass | Steps |
| 05 Related articles | Sketch | Cards | Index |

[P03 09 · Project story](https://marktopper-com-2027.vercel.app/projects/copenhagen-airport/?edit=1&brief=a#reading) replaces the long reading section on this project. The `brief` parameter selects A Board, B Trace, C Window, D Lens or E Files. The choice is independent of the archive reading style and the five existing `case` settings. Technical details and milestones are available below every layout.

The board and magnifier refer to `public/showcase/cph/2.webp`. The times are an example from the app screenshot. The magnifier uses coordinates in the original 460 × 1000 image. If the image changes, check all three positions. The window view is an original ImageGen illustration. Run `node tests/brief.cjs` against the preview to verify interaction and sharing.

Use `src/cph.mjs` as a sample composition. The five renderers in `src/project-sections.mjs` accept project copy, local artwork, ordered screenshots with captions, system topics, example stages and article slugs. The article renderer resolves published titles and dates at build time. For another full template, reuse the container and section IDs, include the project styles and script, and supply that project's own content. The film is specific to CPH. Run `node tests/project.cjs` with the browser setup above.

The inline film plays once on a normal page load. Reduced motion, data saving, a reported autoplay block or a direct section link leaves the Play button ready. Scrolling past the film pauses it. The original hero’s Play film button starts the same player full-screen. Use the slider or arrow keys to seek and Escape to close the full-screen view. In the walkthrough, swipe, choose a dot or use the arrow keys to change screens. Reduced motion uses stills with cuts. All five images and captions remain available without JavaScript. Run node tests/cph.cjs against the preview with the browser setup above.

## Paper flight

[Paper flight](https://marktopper-com-2027.vercel.app/flight/) is an unlisted, standalone experiment. The existing public/ copy step serves public/flight/ directly. It shares the portfolio’s app screenshots and monogram. It has its own styling, scripts, theme and route selector, with no writes to portfolio preferences. The page is listed in the review picker and excluded from the sitemap.

The paper plane takes inspiration from [Ben Breslow’s scroll interaction](https://benbreslow.dev/). Its folds are SVG, and the sky and coast are original AI-generated illustrations. The plane and screen positions come from the same route calculation, using the measured dimensions of each project. Scroll either way or start Play flight. Select Glide, Weave or Loop to compare routes at the current position. Append `?route=weave` or `?route=loop` for direct links. Wheel, touch or navigation interrupts playback. Reduced motion keeps a static gallery. Run `node tests/flight.cjs` with the Chrome setup above.
