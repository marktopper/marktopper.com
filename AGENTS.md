# Portfolio maintenance

## Keep the component library current

Treat the [component library](/public/components/) as part of the implementation. For every new, changed, renamed or removed component, section, layout, interaction, motion or transition, update the library in the same change. Check the real preview even when it inherits a visual change automatically.

- Reuse the production renderer. Give each supported style a working example, stable code, human-readable name and a short instruction describing how to trigger the interaction. Include settled selections and styles accessible only through older preview links. Exclude retired variants that can no longer render.
- Keep shared names, mix positions, defaults, flight routes and flyers in `public/review.js` in sync with the URL validation in `src/index.html` and the mixer in `src/motion.js`. Register new families and standalone examples in `public/components/catalog.js`. Use an existing local route, its selector and the minimum preview parameters. Do not copy component markup into the library.
- Never recycle a code or renumber existing references. Preserve distinctions such as `P01 13A` for the homepage and `P03 13A` for the airport project. Use the same ID in feedback, links and tests. When retiring a style, update the examples, hints, tests and README as applicable.
- Keep `/components/` and its assets off the exact hostname `marktopper.com`. Preserve both the Vercel host rule and the client fallback. Show the library on other hosts, keep it out of the sitemap, RSS and numbered page directory, and retain `noindex`. Never point a test deployment or DNS change at the original domain.
- Before handoff, run `npm run build`, `npm run lint` and `npm test`. With the local preview running, use `node tests/components.cjs` to visit every example. Check changed references directly on desktop and mobile, in both themes and with reduced motion. Verify replay, keyboard and touch interaction, and that previewing a style leaves saved portfolio choices unchanged. Update coverage when adding behavior.

Follow the repository's independent review requirements before release.
