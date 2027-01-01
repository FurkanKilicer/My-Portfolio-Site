# Design: the lawn

One world, seen from above. The lawn is in the middle and every page lies on one side of it. Opening a page pans the camera there; the lawn stays in view as a strip and its toys become the menu.

The way it navigates is inspired by kiabai.me. The world, objects, code and content are our own.

## Navigation

| Page | Where | Scrolls |
| --- | --- | --- |
| Projects (each one), Architecture | left | down |
| Expertise, Contact | right | down |
| About | above | sideways |
| All projects, Experience | below | sideways |

- On phones every page keeps its side, and pages scroll down. Pages to the left and right fill the screen, without the strip; above and below it stays.
- Below 688 px of height, sideways pages scroll down too.
- There are no scrollbars. While a page goes on, a button on its edge says which way (`panels/Room.tsx`); after the first scroll only its arrow stays, and at the end it goes. On a phone that button goes at the first scroll, and so do language and theme, except where they lie on the strip. The back button scrolls away where the strip is there to go back, and stays on pages without it.
- The URL hash is the open page, so links and browser Back work. Escape, the back button and a click on the strip's grass return to the lawn.
- Two pages on the same side swap in place; nothing pans.
- The way back is a round tuft of grass. Its name shows beside it on hover and keyboard focus.

## Motion

| Moment | What moves | Timing |
| --- | --- | --- |
| First look | The name wipes in from left to right, at once, 800 ms. A photo of the lawn (`public/lawn/`) until the 3D is there. Its first frame is the same picture, blade by blade; then the wind gets up, the name is mown and the toys pop up one by one. After any change to the grass, make the photos again, and with them the picture for shared links (`opengraph-image.jpg`): `node scripts/lawn-still.mjs` | 1.3 s (`CUT`, `POP` in `scene.ts`) |
| Hover a toy | It hops and its label turns yellow (that of the open page is blue and stays so); the name in the grass stays | at once |
| Open | The world pans (`.world`, one transform) | 950 ms ease-in-out |
| | Toys move into the strip | tied to the pan, same start and end |
| | Page content rises 20 px, 50 ms apart, at most 5 steps | from 600 ms |
| Featured projects, About | Their panels open in turn while the page scrolls past; moving the pointer onto one, or keyboard focus, opens that one | 450 ms each |
| Swap | Old page fades, new content rises | 160 ms, from 90 ms |
| Close | Same path back | same |
| Contact | The mail comes out of the mailbox, 80 ms apart | 700 ms ease-out, from 700 ms; on a swap 450 ms, from 90 ms |
| Theme | New theme opens as a circle from its button | 700 ms ease-in-out |
| Language | The mark slides to the chosen language | 200 ms ease-out |

Reduced motion: no pan, no wind, no theme circle, content only fades.

## Colour and type

Google Sans Flex, one variable family with rounded ends; its width axis makes headings wide. The file (`src/app/fonts/google-sans-flex.woff2`, 60 KB) holds only ASCII, the letters of Turkish, â î û é, and common punctuation. For other letters make it again from Google's `GoogleSansFlex[ROND,opsz,slnt,wdth,wght].ttf` with the npm package `subset-font`: `wght` 400-850, `wdth` 100-125, `ROND` fixed at 100, `opsz` at 24, `slnt` at 0, target `woff2`. Architecture parts keep their colours everywhere (host blue, catalog orange, cart yellow, dashboard green). Dark theme is night on the lawn, with fireflies. The theme follows the system live; the button overrides it for the current tab until the system changes.

The values live at the top of `src/app/globals.css`; change them there first, then here.

| Token | For | Day | Night |
| --- | --- | --- | --- |
| `--host` | host blue, main actions | `#2b3fff` | same |
| `--host-text` | host blue as text | `#2b3fff` | `#8b97ff` |
| `--catalog` | catalog orange | `#ff5a36` | same |
| `--cart` | cart yellow, hover | `#ffc21a` | same |
| `--dashboard` | dashboard green | `#00b383` | same |
| `--shared` | shared grey | `#4a5661` | same |
| `--ground` | page background | `#e6eae5` | `#11171c` |
| `--card` | cards | `#f6f8f4` | `#1c242a` |
| `--ink` | text | `#101418` | `#eef1ec` |
| `--dim` | quieter text | `#4d565c` | `#a3adb3` |
| `--tool-ink` | tool logos in black or white | `#2a3238` | `#e4e9e6` |
| `--lawn` | grass drawn in CSS | `#4e9853` | `#225853` |
| `--mown` | mown letters | `#ecf8b8` | `#a4f0c6` |

Two colours have no token and are written where they are used: pink `#ff8fc0`, and `#3f51ff`, a lighter host blue for Projects and Expertise. `--line` and the `--glass` colours are see-through, so they are `rgb()` values in the same file.

## Buttons

Everything to press is a key of the same plastic as the toys (`.key` in `globals.css`): a lit face on a thick edge, which goes down when pressed. `--face` is its colour and the edge follows from it: white by default, `is-host` for the main action of a page, `is-ink` for the scroll button. The names on the lawn have a tip that points at their toy.

## Grass

All of it is in the shaders at the top of `lawn/scene.ts`. Blades grow in patches that lean the same way and share a tint (`patchAt`); wind crosses in long waves that bend the blades and light their tips together (`windAt`). Letters are mown, with a shadow along their edge (`mownAt`), and blades that would fall over a letter are kept short. Colours, set in the same file:

| Colour | Day | Night |
| --- | --- | --- |
| `uRoot` | `#15593b` | `#071c22` |
| `uCool` | `#2f9457` | `#114a4d` |
| `uWarm` | `#6db748` | `#1f6a58` |
| `uTip` | `#d3ec8c` | `#7fd6bb` |
| `uMown` | `#ecf8b8` | `#a4f0c6` |

A version with a design canvas instead of grass is on the local branch `yedek/tuval-surumu`; the lawn before this grass is on `yedek/cimenli-surum`.

## Changing things

| To change | Edit |
| --- | --- |
| A toy's shape | its part of `scripts/toys/`, then `node scripts/toys/make.mjs` |
| Where toys lie, which side a page is on, strip size | `src/components/lawn/items.ts` |
| Order in the strip | `ORDER` in `src/components/lawn/items.ts` |
| Page content | `src/locales/{tr,en}.json` |
| Page layout | `src/components/panels/` |
| Pan speed and easing | `.world` in `src/app/globals.css` (keep `.room`'s delay equal to it; the toys follow by themselves) |

About is one long row: badge, introduction, contact, work and education, featured projects as coloured panels of which one is open, films. The projects are chosen in `panels/about-data.ts`; the CV links there open the PDF in the language of the page. The film posters (`public/about/films/`) are the official ones and belong to their studios.

The page starts with a name badge on a lanyard (`panels/Badge.tsx`, photo in `public/furkan.webp`). A small rope simulation, no library, lets it fall in, swing, stretch and be thrown; a click anywhere on it, as its key says, turns it to a QR code (`public/contact-qr.svg`) that saves the contact. The phone number is left out of the site, this code and the CVs in `public/` on purpose. If the email changes, that file has to be made again.

The contact tiles are glass (`.glass`). Glass only shows over something, so three circles in the toy colours sit behind them (`.glass-shapes`). Use it there only. Under the pointer a tile fills with the colour of the shape behind it (`.flood`).

Experience is the stump from the lawn, cut open (`panels/Experience.tsx`). The trunk stays in place while the jobs pass beside it, without boxes. Its rings are to scale: time runs from the heart to the bark, a job is as thick as it was long, and a job held beside another one takes a slice. The job being read is painted; clicking a ring goes to its job. The drawing follows `from` and `to` in the locales; raise the current job's `to` when a new year starts.

Expertise is the toolbox from the lawn (`panels/Expertise.tsx`): a drawer for every group, and the group being read has its drawer open. Tools are logos made of thick plastic, from `public/tools.svg`; colours and names are in `panels/expertise-data.ts`. A tool that appears in a project's `stack` can be picked and shows up to five of those projects.

Projects is the crate from the lawn (`panels/Projects.tsx`) with a sleeve for every project. Projects pass beside it in groups: `group` on every project, titles and order in `products.groups` in the locales. A group has one of the crate's colours, and its sleeves are painted while it is read. Projects carry no years. The project under the pointer rises in the crate and beside it; clicking a sleeve goes to it. The first of a group is large: one with a `mobile` picture if there is one, confidential work comes last. Project pages use the same colours and all tell their story in the same order: role and status, overview, problem, key features, contribution, stack as plastic logos, next project. The devices stand on a stage in the project's colour. A point written as "Name: what it does" or "Problem; solution" gets its first half in bold. `architecture` and `challenges` are optional in the locales and only shown where there is something true to say.

Architecture is the stack of blocks from the lawn (`panels/Architecture.tsx`): the same six blocks rebuild themselves into the architecture being read. Texts are `architecture.steps` in the locales; where the blocks lie in every step is `PLACES`, in the same order. To add a step, add one to both locales and to `PLACES`. Every step rests on a real project: facts about versions, package counts and layers have to stay true. The last step describes this site; keep it true when the site changes.

Contact is the mailbox from the lawn (`panels/Contact.tsx`) and the mail that comes out of it when the page opens: an envelope with the email address, and a postcard each for LinkedIn and GitHub. Pointing at one lifts it and raises the flag; copying the address lands a rubber stamp on the envelope. There is no form on purpose: the site sends and stores nothing, so it needs no privacy notice for messages.

The toys are sculpted by `scripts/toys`: the character in `mascot.mjs` (colours in `COLOURS`, hair in `LOCKS`), the rest in `things.mjs`. Run `node scripts/toys/make.mjs` after a change to rewrite `public/toys.bin` (all six, about 210 KB). Their soft shadows are painted into the colours, and points that flat faces do not need are left out. Each toy is one mesh and they share one material, so all six cost less to draw than the old ones made of loose blocks. Only the eyes are made in the browser (`lawn/toys.ts`), because they follow the pointer.

## 404

The same lawn with 404 mown into it (`NotFoundPage.tsx`, `lost` in `Lawn.tsx`). The toys lead to their pages on the home page. Addresses under `/en` get it in English.

## Search

- Turkish is `/`, English is `/en`. The language switch (TR and EN side by side, the chosen one marked) changes the address without loading anything. At `/` a visitor gets the language chosen before, or else the browser's: Turkish browsers stay, all others go to `/en`. Search engines are left where they are, so both addresses stay in their results. `/en` is always English.
- Titles and descriptions are `meta` in the locales; the rest of the metadata and the structured data are in `src/lib/seo.ts`.
- The questions on the Contact page (`contact.faq` in the locales) are also the FAQ structured data. Keep them true: search and AI assistants quote them.
- `/llms.txt` is the site as plain text for language models, made from the English locale.

## Performance

- Closed pages are not laid out (`content-visibility: hidden` on `.room`); a page is when it opens, and on a phone only the parts near the screen. A page makes its project pictures on the first visit to it.
- The lawn sets itself up in small steps with a pause between them (`breathe` in `scene.ts`), so a phone stays responsive. The toys share one material.
- The photo of the lawn is the largest thing on the first screen, so `HomePage.tsx` preloads the one that fits the theme and width. Its names and widths are also in `globals.css`; change both.
- Three.js loads after the page, when the browser is idle. Until then, without WebGL, or with data saver on, the same links work on a mown lawn drawn in CSS (background of `.lawn`).
- Beside a page only the strip in view is drawn (scissor in `render`); drawing all of it made pages stutter. On a computer drawing drops to 30 fps after 5 idle seconds, beside a page after 1.5, and screens above 100 Hz get every other frame. On a phone it drops to 30 fps after 1.5 seconds, and without a touch the wind dies down and drawing stops: after 2 seconds beside a page, after 45 on the lawn itself. Nothing is drawn in a hidden tab. Slow devices get fewer blades of grass.
- Project pictures load on the first visit to a page that shows them.
- Projects are shown on a laptop and a phone drawn in CSS (`panels/Devices.tsx`). Pictures: `public/products/web/` (1440 x 760 page) and `public/products/mobile/` (390 x 800 page plus 44 px on top for the status bar), set per project as `image` and `mobile` in the locales. No `mobile`: laptop only. `overlay`: confidential, both screens blank.
