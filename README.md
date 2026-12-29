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

Edit the introduction, featured articles and contact links in `src/home.mjs`. The P01 04A Experience rows, résumé and employer pages share `content/employment.json`. Keep each employer slug stable for `/resume/<slug>/` and its résumé anchor. Each work entry pairs a project slug with its display name. Check the standalone timeline and employer examples (AR19A–C) after editing roles. The home project grid lives in `src/previews.mjs`. src/intro-art.mjs draws the Studio illustration in light and dark palettes.

Add new projects to `content/projects.json` and short list captions to `content/catalog.json`. Set `"original": false` on entries with no counterpart on the original portfolio. Omit `link` until a public site is available. The project list, filters, page directory and sitemap use the same records.

[Letterstack](https://letterstack.app/) is P316 with cover PR56. The five screenshots in `public/showcase/letterstack/` show the public homepage and product tour with sample data. The apps are in private preview.

## Project and achievement artwork

[AR20 · Cover collection](https://marktopper-com-2027.vercel.app/components/#AR20) shows all project and achievement covers. Select a thumbnail to open the full image. Use the PR or AC number and title when discussing a cover.

The original vector drawings in `scripts/cover-art.mjs` extend the homepage Studio illustration. Keep the main subject legible in a centered square crop. Each project and achievement slug has its own composition. Screenshots, certificates and documentary images stay separate.

Keep archive and employer cards at the natural image ratio. Fixed frames should contain the entire still image. Run `node tests/image-fit.cjs` against the local preview to check all indexed pages at seven widths.

To publish a new drawing, add its slug and artwork, assign the next unused PR or AC reference in `content/cover-codes.json`, then run `node scripts/render-covers.cjs` using the Chrome and Playwright setup below. Keep each code tied to its slug across reorders and never reuse retired codes. Commit the 1536 × 564 WebP exports under `public/panoramas/`. The normal build copies these files without requiring Chrome. Rebuild and check AR20, the archive grids, detail pages and social previews. Check Dots.to on the homepage, the Explorer tiles and P03 12A–F when their artwork changes.

## Deployment

Import this repository into a dedicated Vercel project. Use main for production. vercel.json specifies the build and dist output. No environment variables or custom domain are required.

## Page transitions and entrance animations

[M03 · Exit and entrance](https://marktopper-com-2027.vercel.app/components/#M03) demonstrates the shared navigation motion in `public/transitions.css`. In browsers with cross-document view transitions, the outgoing page lifts and fades for 120 ms before the entrance begins. The fades overlap so there is no blank frame. Back reverses the direction. Native links, history and scroll restoration stay in the browser’s control. Reduced motion skips both effects. Run `node tests/transitions.cjs` against the preview to check the timing and direction.

Page content animates once per visit as each element comes into view. The shared observer in public/entrances.js waits for the destination on direct links and skips content passed during fast scrolling. Use the same observer for new page entrances. Without JavaScript, Intersection Observer or motion enabled, the content stays readable. Explicit replay, hover and playback controls remain independent. Run `node tests/entrances.cjs` against the preview with the browser setup below.

## Component library

[Browse the live library](https://marktopper-com-2027.vercel.app/components/) or open `/components/` on the local preview. The footer and layout mixer link to it on every hostname except `marktopper.com`. It has no public page number, is excluded from discovery feeds and uses `noindex`.

Search by name or code, filter by group, or step through the matches with the arrows. Each preview runs a standalone example built from the same renderer as the portfolio. **Open example** loads it directly in a new tab. Replay restarts it. Use the phone button to narrow the frame on desktop. Use **Copy reference** to insert the ID and name into a request like “Add P03 13B · App tour — Stage below the hero on Meal4U.” **Copy link** opens that exact example, such as [P03 13B](https://marktopper-com-2027.vercel.app/components/#P03-13B). The same number can identify different designs on different pages, so include the prefix.

Home and Copenhagen Airport retain P01 and P03. The library keeps P02 for the archived Paper Flight examples. Shared archive layouts, headers and logos keep their mixer numbers. AR identifies archive components and M identifies motion and controls. Combined references select a layout in context. For example, [AR04 08E](https://marktopper-com-2027.vercel.app/components/#AR04-08E) shows the wide package list. The library includes settled choices without adding them back to the mixer.

Public pages and the library choose their components independently. To remove the Stage app tour from Copenhagen Airport, set `projectOverrides['copenhagen-airport']` to `caseSections.filter(id=>id!=='screens-b')` in `src/placements.mjs`. Keep the renderer, assets and [standalone example](https://marktopper-com-2027.vercel.app/components/examples/airport-screens-b.html) available as `P03 13B`. The iframe provides a resizable viewport for the example. It never needs the airport page to be published.

To hide an archive block, set `omittedProjectBlocks` in `src/placements.mjs`. For example, `{fuzetea:['video'],meal4u:['example']}` hides the campaign clip and the entire Meal4U example section on their project pages. Keep the underlying samples in `content/examples.json` for library use.

`src/examples.mjs` and `archiveExamples` in `src/archive.mjs` generate `/components/examples/*.html`. The catalog maps stable IDs to those examples. The build test omits public placements in a temporary project and compares the resulting examples byte for byte.

On phones, tap **Browse components** to open the full-screen list. The current reference stays on the button as you scroll. Tap a result to return to the preview, or close the menu to keep your place. Search and group filters carry over when you rotate the screen. Run `node tests/mobile-menu.cjs` against the local preview to check the picker and portfolio header.

Follow [AGENTS.md](AGENTS.md) when adding or changing any component, section or motion. Run `node tests/components.cjs` with the browser setup below and the local preview running.

## Explorer icons

Review [project icons](/components/project-icons.html) on preview hosts. Update content/project-icons.json and public/project-icons together. Use a square WebP by default or set `format` to `svg` for a local vector mark. Record its source and distinguish app, website, publisher and brand marks from illustration fallbacks. Set `verified` to true for confirmed icons. The Verification filter treats missing flags as unverified. Included controls the opening animation. A highlight label also places the project in the final ring. Keep highlighted entries first in ring order. Use a shared `icon` key to combine packages in the opening animation. Use `project` and `title` for separate brands linking to one case study.

Stack orbit remains available in the component library as P01 01K.

## Layout mixer

Assign each new public route the next unused P number in `content/page-codes.json`. Keep retired numbers reserved and preserve codes across menu reorders. P02 is retired from the page selector.

[Review every page](https://marktopper-com-2027.vercel.app/?edit=1) or [start between the phones](https://marktopper-com-2027.vercel.app/components/#M07). P01 is Home and P03 is Copenhagen Airport. Use the P number to identify a page in feedback, even if its menu position changes. **Copy picks** gives you a checklist of codes, variant names and a link that reopens the mixer. **Copy mix link** hides the controls for a clean preview.

Normal visits show no layout controls. Use `?edit=1` to open the numbered page directory and project section links. Collapse it with × or Escape and reopen it with **Review pages**. Use `?edit=0` for a clean preview. The [layout mixer example](https://marktopper-com-2027.vercel.app/components/#M08) keeps the interactive design controls in the component library.

P01 keeps Mark's selections in both static HTML and shared previews. These sections remain on the page and in the full **Copy picks** summary. Home includes 06D Contact followed by the shared 10F footer. **13 · App screens** and all its variations remain in the library.

| Code | Section | Selection |
| --- | --- | --- |
| 01F | Introduction | Studio |
| 02E | About | Profile |
| 12A | Open source | Alpine |
| 03G | Projects | Grid |
| 15A | Explorer | Orbit |
| 04A | Experience | Rows |
| 14C | Lettering | Blueprint |
| 05D | Writing | Sketch |
| 11A | Journey | Orbit |
| 06D | Contact | Postcard |

[HP4 Floating](https://marktopper-com-2027.vercel.app/components/#HP4) is the header position on every page. Scroll to bring the logo, navigation, theme switch and contact link together in one floating capsule. The library keeps HP1 Current, HP2 Fixed and HP3 Scroll up. Old header position links and saved choices cannot override HP4 on the portfolio. Run `node tests/header-position.cjs` to check scrolling, keyboard navigation and replay.

**17B · Capsule** and **18W · Kiln** are settled across the portfolio. Earlier links with explicit header or logo variants still work. Regular visits and Reset use Capsule and Kiln. [M11 · Contact beam](https://marktopper-com-2027.vercel.app/components/#M11) shows the Get in touch link with the same animated border as Play film on the airport page.

[13 · App screens](https://marktopper-com-2027.vercel.app/components/#M08) defaults to A Orbit, which moves desktop screenshots and phones around the same globe. Use the arrows or swipe to watch one device dip behind the globe as another rises on the opposite side. Compare B Dawn, C Stack, D Stage and E Split, or pair desktop and phone screenshots with F Laptop, G Studio and H Layers. Copenhagen Airport has independent project choices, even for section numbers already decided on Home.

[P04 Projects](https://marktopper-com-2027.vercel.app/projects/) uses **07A Classic** with **08J-P Mosaic then pairs**. The first six projects in the existing order form two groups of three. Each group starts with a wide preview followed by a pair. Every later project uses the paired preview size, including after filtering. The page shares HP4 and 10F with Home. [Preview the combination](https://marktopper-com-2027.vercel.app/components/#P04-08J-P) or [compare individual layouts](https://marktopper-com-2027.vercel.app/components/examples/archive-projects.html?edit=1#catalog) in the library.

Choose **F** Tilt, **G** Trio, **H** Zigzag, **I** Index, **J** Mosaic, **K** Posters, **L** Pairs, **M** Journal, **N** Icons or **O** Cinema. Hover or focus the preview to expand a screenshot. Use ↑ and ↓ to pan tall screenshots. On touchscreens scroll through the list. Projects without Selected Work media use the existing panorama and initials. The component library lists these standalone samples under **Project lists**. Their letters apply only to Projects. Other collections show Classic when a project-only letter is present.

[10F Harbour](https://marktopper-com-2027.vercel.app/components/#10F) closes every page, including [Home](https://marktopper-com-2027.vercel.app/#directory). The contact card keeps the email and social links. Harbour supplies the signature, navigation, skyline and Back to top link. The library keeps all ten footers, 10A–J, in [the standalone footer preview](https://marktopper-com-2027.vercel.app/components/examples/archive-directory.html?edit=1#directory). Run `node tests/footer.cjs` to check the layouts, links and library examples.

P05 Writing, P06 Achievements, P07 Open source, P08 Résumé, P09 Security work and P10 Career chapters use **07A Heading** and **08A Collection**. P11 Coaching platform backend infrastructure and every individual blog post, achievement, career chapter and résumé role use **07A Heading** and **09A Reading**. The `isClassicArchive` rule in `src/placements.mjs` also covers new entries. Older shared links keep their anchors and use Classic even if the mix or saved preferences specify another layout.

The library keeps A–E for [07 Heading](https://marktopper-com-2027.vercel.app/components/#07A), [08 Collection](https://marktopper-com-2027.vercel.app/components/#08A) and [09 Reading](https://marktopper-com-2027.vercel.app/components/#09A). The mix URL stores sections 01 through 15 in order and appends the header letter. Older links retain available choices and use the selected layout where alternatives have retired. Reset restores the defaults and retains the current theme.

The homepage flight (16) and flying object picker (19) are retired. Old links cannot enable them. The independent P02 examples remain in the component library.

## Lettering and Explorer

The homepage uses [P01 14C · Blueprint](/components/#P01-14C) before Writing. The three layers assemble alongside the headline. The poster links to the full writing archive.

Compare all ten [Writing studies](/components/examples/writing-studies.html) in the component library, W01 through W10. W01 shares its artwork and animation with the homepage. The original [kinetic lettering study](https://x.com/javiiarchive/status/2129575896399196289) remains available as P01 14A and P01 14B with the gradient mosaic.
Use `/?edit=1#explore` for the [project explorer](https://x.com/bogdan_qclay/status/2133890758469939503) after Selected Work. Its cover tiles link to seven projects. The final ring links to the project index in the center.

The intros play once when visible. The final project ring orbits continuously while visible. Hover, focus or pause to hold it still. Pause, skip or replay from the controls. Reduced motion and keyboard navigation expose the settled layouts. The links are ordinary HTML and the canvases are decorative. Project slugs and inline icons are in src/features.mjs. The thumbnails reuse the archive panoramas. No footage from either reference is served.

## App screens

Open `/components/#M08` to compare eight layouts. The rotating phones and changing horizon take inspiration from [this motion reference](https://x.com/javiiarchive/status/2124186287443693855). Choose a device to open its image, or use Browse to start at the first one. Swipe, use the arrows or press the left and right arrow keys in the viewer. Escape returns to the gallery. Manual navigation pauses rotation. Reduced motion keeps the same controls without autoplay.

[P01 13A1 · Snow](https://marktopper-com-2027.vercel.app/components/#P01-13A1) is the default Orbit background. Choose **A Orbit** in Mix layouts, then select **13A1 Snow**, **13A2 Confetti**, **13A3 Icons**, **13A4 Stars** or **13A5 Meteors**. Copy mix link preserves the effect with `fall=1` through `fall=5`. The gallery pause button also stops the falling effect. Reduced motion keeps a static arrangement. Each choice has a standalone component example. [13A0 Original cards](https://marktopper-com-2027.vercel.app/components/#P01-13A0) is archived in the library only.

The gallery uses the existing public images, captions and project links. Orbit and layouts F–H extend the viewer from 12 to 15 screenshots with Outcall, AutoAgents and AutoSkills. In src/apps.mjs, features selects each project's image indexes from content/examples.json and supplies the work context. The devices list interleaves three desktop previews with six phones for Orbit. The other layouts use the same six phones and F–H keep a separate desktop display. Keep the original frames intact in the viewer, distinguish backend work from screen design and run the gallery checks after changing the selection.

## Open source

The illustrated story before Selected work is based on the [open-source vignette reference](https://x.com/javiiarchive/status/2048677546632351853). Open `/?edit=1#source` to review the selected layout. Hover, tap or activate “open source” with the keyboard to see the year. Escape closes the note. The eight badges use the Explorer artwork. Each opens its portfolio project page for background and relevant links. Larapack opens Larapack Hooks. The landscape is original SVG artwork. Reduced motion keeps the date and project links available without the zoom, staged reveal or drifting stars.

## Interactive project previews

Open [03G · Projects](https://marktopper-com-2027.vercel.app/?edit=1#work) for the responsive two-column grid.

Hold the pointer over a preview to expand it. Move toward the bottom or top edge to scroll down or up. The closer the pointer is to the edge, the faster the screenshot moves, up to 115 pixels per second in Selected Work and 300 in the project directory. Move back to the middle to stop and read. Keyboard users can focus a preview, use ↑ and ↓ to pan and press Enter to visit the project. On touchscreens, scrolling opens previews and one tap follows the link. Reduced motion shows the expanded images without the automatic movement.

Selected work includes six cards. Each needs two frame heights of media. Sir and GetPatched use separate tall captures, and Copenhagen Airport arranges five app screens in two rows. Screenshots pan up to one frame height at 115 px/s on hover. Touch scrolling previews up to half a frame at 60 px/s or less. Voyager, Brawl, MathPHP, Dots, HackerOS, Vulns.cc and TestParity retain their directory previews. AutoAgents and AutoSkills remain in the full Projects directory and the app gallery. The AutoAgents and AutoSkills marks come from the live site headers. The Brawl icon uses the game’s crossed axes. The website captures in `public/previews` come from [Outcall](https://www.outcall.dev/), [AutoAgents](https://autoagents.dev/), [AutoSkills](https://autoskills.dev/), [Shipper CLI](https://shippercli.com/), [Sir](https://www.sir.sh/), [HackerOS](https://hackeros.net/) and [GetPatched](https://getpatched.dev/). Copenhagen Airport and REMA 1000 reuse their project galleries. [TestParity](https://testparity.com/), [Vulns.cc](https://vulns.cc/), [MathPHP](https://mathphp.com/) and Laravel Voyager use single-screen ImageGen mockups with sample data. Dots.to uses the archive illustration. The [Brawl](https://github.com/marktopper/brawl.dots.to) card uses the Wildwood Arena title screen captured from the local game build and links to its project page, where visitors can open the public source. Edit the selection, illustrations and captions in src/previews.mjs. The grid lazy-loads the screenshots. Gallery layouts 13F–H reuse the three desktop images. Run node tests/previews.cjs with the browser setup below.

## Code in motion

Open [P01 11A · Journey · Orbit](/components/#P01-11A) in the component library to review this standalone section. Move across the lettering or activate the word by touch, Enter or Space to replay it. The shapes stop when the section is offscreen. The pause button controls the orbit. With reduced motion, only the letter colors change on activation. The ride links to its separate public Vercel deployment. Career chapters open the local archive.

The lettering and orbit take inspiration from [Javi’s motion study](https://x.com/javiiarchive/status/2046879893980365197). The artwork and interactions are generated here. No video or external animation library is required.

The profile uses the public portrait from marktopper.com. Contact includes GitHub, LinkedIn, Toptal and X.

For the optional browser regression check, install Chrome and make the Playwright package available to Node (for example with npm install --no-save --package-lock=false playwright). Start the local preview and run node tests/browser.cjs, node tests/journey.cjs, node tests/source.cjs, node tests/apps.cjs and node tests/features.cjs in another terminal. Pass an HTTPS site URL without a trailing slash as the argument to check production instead.

## Portfolio archive

The 2027 site includes a snapshot of the public marktopper.com catalog from December 2026. Project records, articles, milestones, career chapters, employment, packages and captions live in content/. Keep slugs stable and retain individual and Ulties team credits. Use Markdown in article bodies. The static build renders Markdown with raw HTML disabled and copies public/ into dist/. Only add assets approved for publication.

The home page highlights selected entries. The searchable /projects/ and /blog/ indexes, /achievements/, /career/, /open-source/, /security-work/ and /resume/ work independently of the original site. Links to the original ride and project experiences preserve access to the interactive versions. The résumé PDF is a snapshot. Replace it when revising the public résumé.

Career chapters use `/career/` (P10) and `/career/<slug>/` (P297–P305). Vercel and `npm run preview` use the permanent redirect rules in `vercel.json` for old `/ride` bookmarks. Keep these out of the page directory and sitemap. Run `node tests/career.cjs` against the local preview or pass the 2027 Vercel origin. This check also opens the AR03 library example, which is intentionally unavailable on `marktopper.com`.

## Search and link previews

The build uses the public origin in `src/seo.mjs` for canonical links, structured data, social cards, robots.txt, the sitemap and RSS. Local builds and preview URLs share this origin. Change it only when moving to a new public domain, then rebuild and check the published URLs. Component examples remain outside the sitemap and use `noindex`.

Descriptions use the first paragraph of each record unless a custom summary is provided in `src/seo.mjs`. Check the generated description when editing a record. To refresh the shared preview image after changing the illustration or logo, build first, run `node scripts/portfolio-card.cjs` using the Chrome and Playwright setup above, then rebuild to include `public/portfolio.png`.

Run npm ci, npm run build, npm run lint and npm test after content changes. The archive checks compare published records with index links, detail pages, article text, project details, assets and the sitemap.

## Shared project template and Copenhagen Airport

[Copenhagen Airport](https://marktopper-com-2027.vercel.app/projects/copenhagen-airport/) provides the template for all project pages. The 18-second silent film takes inspiration from [Anton Osika’s app trailer](https://x.com/antonosika/status/2133563301040963760). Its phone, light and camera movement are rendered locally. The film and the walkthrough use the five existing CPH screenshots in content/examples.json. The flight is an example from those images.

[Copenhagen Airport](https://marktopper-com-2027.vercel.app/projects/copenhagen-airport/#role) uses **P03 12D Drift with BG08 Parking pass** and **P03 15A Orbit**. The project keeps these choices even with an older link or saved mix. Copy picks includes the settled choices. The first five characters of `case` represent 12, 13, 15, 11 and 05 in order, with `daaba` as the default. Try the other layouts in the component library.

| Section | A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- | --- |
| 12 Engineering | Badges | Board | Notes | Drift | Drop | Flip |
| 15 Systems | Orbit | Grid | Rail | Dial | Radar | Pulse |

[Compare Engineering backgrounds](https://marktopper-com-2027.vercel.app/components/#P03-BG08) in the library. In the [isolated example](https://marktopper-com-2027.vercel.app/components/examples/airport-role.html?edit=1#role) try all six layouts with backgrounds BG00–20. Reset returns to 12D with BG08. The [Systems example](https://marktopper-com-2027.vercel.app/components/examples/airport-systems.html?edit=1#systems) supports 15A–F. In 15A the captions crossfade in the center of the orbit, or below it on smaller screens.

BG01–04 are photographic concepts created with ImageGen. They illustrate the airport setting and do not document actual CPH facilities. BG05–08 use the existing app screenshots. BG09–20 are original illustrations inspired by [CPH](https://www.cph.dk/en) and its [passenger app](https://apps.apple.com/dk/app/cph-airport/id381517014). The map, boarding pass and other graphics are illustrative. Rebuild BG05–20 with `node scripts/airport-backgrounds.cjs` using the Chrome setup above. Run `node tests/airport-backgrounds.cjs` against the local preview.

12D–F animate the panorama and individual badges as they enter the viewport. In 15A and 15D–F, the highlighted topic and description advance together every 10 seconds while the section is visible. Clicking or tapping a topic restarts the countdown and keeps the orbit moving. Keyboard focus holds the tiles still until you select with a pointer or choose Resume orbit. An explicit pause stays in effect until you resume. Reduced motion leaves the controls manual.

Copenhagen Airport uses 07A, 12D with BG08, 13A, 15A and 09E. Other projects can show all three 13 walkthroughs together. `#screens`, `#screens-b` and `#screens-c` open Fan, Stage and Strip. Change the project’s entry in `projectOverrides` in `src/placements.mjs` to omit individual tours. Each tour has its own controls. Print and script-free views show one complete screenshot gallery. [P03 09E · Files](https://marktopper-com-2027.vercel.app/components/#P03-09E) shows the backend notes. Public project pages keep additional resources beside the notes and reserve the expandable 21A section for the library. The project page keeps the technology list and milestones. The full “When a flight time changes” example remains in [P03 21A · Technical details](https://marktopper-com-2027.vercel.app/components/#P03-21A). Both `#reading` and `#reading-e` still work. Run `node tests/brief.cjs` to verify the note controls and links.

## Reviewing project pages

Open a project with `?edit=1`. Its review bar identifies the page and links to the numbered sections. Use **Copy picks** when sending feedback. The public layout uses the same ten sections on every project. The case study library has independent examples of [Voyager with screenshots](https://marktopper-com-2027.vercel.app/components/#CS01), [Eupry with illustrations](https://marktopper-com-2027.vercel.app/components/#CS02) and [Applicator in development](https://marktopper-com-2027.vercel.app/components/#CS03).

- Update the project description, role, links and technical notes in `content/projects.json`. Store gallery images and captions in `content/examples.json`. Original material stays in the technical disclosure.
- Edit the three stages, endpoints, reading group and optional screenshot captions in `content/project-stories.json`. The stage descriptions also supply the orbit and illustrated cards. The film uses the project's images, cover and labels. The original CPH film and copy live in `src/cph.mjs`.
- Use `src/placements.mjs` to change the section list per project. Keep the samples in `archiveExamples` independent. Run `node tests/case-pages.cjs` and `node tests/project.cjs` on the preview to check the shared and airport layouts.

## Airport film variations

[Compare P03 20A–K](https://marktopper-com-2027.vercel.app/components/#P03-20A) in the component library. 20A keeps the original inline film. The ten alternatives are Board, Route, Ticket, Radar, Poster, Window, Strip, Runway, Signs and Studio. Select an example or scrub to 0:05 for the titles and 0:08 for the five app screens. The optional sixth letter of `case` selects the film in the standalone example. Run `node tests/film.cjs` to verify the ten alternatives.

The project opens with the [P03 07A app hero](https://marktopper-com-2027.vercel.app/components/#P03-07A). A CSS border glow inspired by [Border Beam](https://libraries.dev/beam) follows Play film while the button is in view. It pauses during playback and stays still with reduced motion. Select Play film to start the 18-second film in full screen. Use the slider or arrow keys to seek and Escape to close the full-screen view. In the walkthrough, swipe, choose a dot or use the arrow keys to change screens. Reduced motion uses stills with cuts. All five images and captions remain available without JavaScript. Run node tests/cph.cjs against the preview with the browser setup above.

## Paper Flight examples

The standalone P02 page has been retired. The [component library](https://marktopper-com-2027.vercel.app/components/#P02-16A) preserves its routes, flyers and stops F01–F05. `src/examples.mjs` composes these examples with `src/flight.mjs` and assets in `public/components/flight/`. The route controls and artwork load only in the library.

The paper plane takes inspiration from [Ben Breslow’s scroll interaction](https://benbreslow.dev/). Its folds are SVG, and the sky and coast are original AI-generated illustrations. The plane and screen positions come from the same route calculation, using the measured dimensions of each project. Scroll either way or start Play flight. Select Glide, Weave or Loop to compare routes at the current position. Append `?route=weave` or `?route=loop` for direct links. Wheel, touch or navigation interrupts playback. Reduced motion keeps a static gallery. Run `node tests/flight.cjs` with the Chrome setup above.

## Project section review

On preview hosts, each project opens with numbered suggestions. Use
`?review=review`, `?review=current` or `?review=proposed` to choose a view.
The view follows the tab. Keep and Remove overrides stay in this browser on this
hostname. Choose Reset to clear an override. Copy feedback exports this
page’s choices and opens a text field for manual copying. No choice publishes a change.
The review interface and additions stay off marktopper.com and www.marktopper.com.

Maintain one entry per slug in `content/project-review.json` with the preferred
tour layout, breakdown heading, companion slug and reason for the connection.
The additions use CS 29A (companion), 30A (sequence), 31A (Night Shift) and
32A (image study). Keep their standalone previews registered in the component
catalog. Run `node tests/project-review.cjs` against the local preview.

## Approval queue

Run `npm run build` and `npm run preview`, then open
[the review queue](http://127.0.0.1:4173/todo/). The build uses the public page
directory, project media registry and rendered page content to identify review
items. Component examples are references, not extra approval tasks. The [preview queue](https://marktopper-com-2027.vercel.app/todo/#decisions)
is public on Vercel preview hosts. Both portfolio domains block the queue and
its JSON. Only put public material in the build. Use Decisions to filter by
section action, design, content gap, media type or requested changes. Projects
without screenshots and those with incomplete details have content checks.
Tap a decision button to save immediately. The filled button shows the saved
choice. Choose Reset beside a decision to return only that item to pending.
Approve as is resolves a check. Needs changes leaves it open.

Open [Films](http://127.0.0.1:4173/todo/#films) to play each project film in a new tab.
Review media opens the images, icons and film used by a section. Keep requires
all of them to be approved. No film resolves the film decision and hides playback
in Proposed. The existing film-bearing section still requires removal or revision.
Rejected cuts are recorded by fingerprint in `content/rejected-films.json`.
New cuts return to pending. When changing a custom film, include any new external
artwork in its fingerprint in `src/approvals.mjs`.

Review every section with Keep or Remove. Approve an image or icon once across
all pages that reference it. Replace flags it for follow-up. A new asset at the
same URL has a different content fingerprint and requires a fresh decision.
When nothing remains pending, the page displays the chosen sections and hides
the review controls. In Completed, use Reset beside any decision to reopen it. The Variants tab opens live examples and does not add
approval requirements.

Use the same browser and origin throughout. Local storage on localhost,
127.0.0.1 and Vercel is separate. Export a JSON backup before clearing site
storage. Decisions are browser previews, not edits to published source.
Run `node tests/approvals.cjs` to check the queue and all numbered pages.

### Missing pages

[Review the five 404 designs locally](http://127.0.0.1:4173/todo/#E404).
Choose one design to preview it on missing paths in the same browser and origin.
Return to Completed to reopen the choice. The deployed fallback stays on
404A until a design is selected for release in `src/not-found.mjs`.
The library keeps independent examples 404A through 404E. Test missing paths
using `npm run preview` to verify the HTTP 404 response.

### Project films

The silent MP4 captures in `public/films/` use native playback and chapter
buttons. Update chapter timestamps and text alternatives in `src/recordings.mjs`,
then check playback with `npm run preview` so browser seeking works.
The library includes Avatar (CS07), Sir’s sample release-notes tour (CS08),
Shipper’s configuration trace (CS15), Puzzible’s original YouTube link (CS10)
and HackerOS Night Shift gameplay (CS14). Eupry (CS16) shows sample temperature
data, Hack IT (CS17) shows the machine browser concept, and HackerTXT (CS13)
shows an illustrative policy. CS11 and CS09 preserve the earlier HackerOS
dialogue and simulated Shipper deployment. P16 37A uses local logos from
the [Shipper provider catalog](https://shippercli.com/providers). Ploi, Forge and EasyPanel switch to their upstream logo-dark assets with the site theme. Pause the
marquee or enable reduced motion to view a static layout.
CS01, CS02, CS05 and CS12 retain earlier cuts.
CS12 shows the Hack IT console redesign with fictional machines and sample progress.
The three Larapack pages, Voyager and Voyager Hooks omit playback.
GetPatched (CS04) simulates installation on an Ubuntu server with the signed
repository already configured. No commands run on a live server.

### Project stack (36C)

Each project shows one plain, dot-separated line. Preview it at /components/#P23-36C. Projects without documented tools show their known scope and retain a stack confirmation in /todo. The interactive sticker sheets are library-only.

### Archived stack stickers (36A and 36B)

Open `/components/#P23-36A` for SCAYLE or `/components/#P03-36A` for Copenhagen Airport. Run `node tests/stack.cjs` with the local preview running. All stickers start visible. Tap or press Enter to peel and drop, drag to layer, and use Escape or tap the exposed note to restore one. Reset restores the board. Compare 01 Vinyl (?stack=01, library 36B) and 02 Paper (?stack=02, library 36A) on preview hosts.

Use the project's verified `tech` list in `content/projects.json`. Add short explanations in `src/stack.mjs`. Its supplemental list comes from project descriptions. Without a list, the board uses the project's existing notes and adds a separate content check. Keep the example independent of placements.

Local wordmarks and icons in public/stack-logos/ come from [SVG Logos](https://github.com/gilbarbara/logos) (Iconify 1.2.21), [Devicon](https://github.com/devicons/devicon) (Iconify 1.2.94), [SVGL](https://svgl.app/) (React, GitHub, PayPal and PostgreSQL) [Laravel](https://laravel.com/img/logotype.min.svg), [Spark](https://spark.laravel.com/) and [Mobile Detect](https://demo.mobiledetect.net/logo-github.png). See [licenses](public/stack-logos/LICENSE.txt). Use a full wordmark when available, otherwise pair the symbol with a visible label. The folded underside mirrors the same paper shape as the front. Reduced motion keeps the note accessible without the peel.

The Nova glyph uses [Simple Icons 16.41.0](https://github.com/simple-icons/simple-icons/tree/16.41.0) (CC0). Concept symbols use [Lucide](https://lucide.dev/) 1.94.0 ([license](public/stack-icons-LICENSE.txt)). Both are inline SVG subsets. Brand marks belong to their owners.

### Checking archive totals

Run `node scripts/check-packages.mjs > /tmp/portfolio-packagist.json` monthly and when
publishing or retiring packages. Check the exit status before using the report.
The script fetches lifetime Packagist totals and flags each additional 500,000
downloads since the stored snapshot. Review the package list against the public
Packagist and npm profiles first. Edit `content/packages.json` for newly verified
work. The Open source count comes from both lists at build time. Never combine
npm time-window counts with lifetime Packagist downloads. Count installations,
including repeats, not unique users. Reconcile list changes and decreases manually.

When a threshold is confirmed, save a new dated snapshot in content, update the
script's baseline, add a dated achievement with its own page and cover codes,
artwork and source link, and update the latest link in the Open source index.
Preserve past snapshots and achievement dates. Use the observation date, since
a cumulative counter cannot establish the date a threshold was crossed.

Before releases run `npm run build && npm run lint && npm test`. Compare the
project, writing, achievement and package lists with the displayed counts and
check the review queue for new assets. Keep article bodies and images local.
The Webman export at marktopper/webman.io (src/content/posts.json) contained
213 published posts on 2026-12-27. Match by slug, preserve local editorial
changes and the nine older archive posts, and avoid reintroducing outbound
original-article links or retrospective notes.
