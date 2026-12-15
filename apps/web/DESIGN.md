---
name: KrishiLoop
direction: field guide (the owner's KrishiGuard AI deck): cream pages, forest bands, Fraunces headlines
dials: {home: {variance: 7, motion: 6, density: 4}, app-screens: {variance: 4, motion: 4, density: 7}}
colors (20 Nov 2026: creamy white and forest, pastel washes, NO yellow or mustard anywhere, owner's rule; the values in
  src/styles/index.css and scripts/contrast.mjs are the truth, and contrast.mjs checks every pair):
  cream (light, the DEFAULT):
    paper: "#FAF6EE"   # creamy white page
    sunk: "#F1EBE0"; card: "#FFFDF8"; raised: "#FFFFFF"
    rule: "#DCD3BF"    # thin lines (paper objects #E6DECB)
    ink: "#14261C"     # forest ink
    ink-2: "#46524A"   # slate text
    ink-3: "#5A645C"   # slate, passes AA on every cream surface
    eyebrow: "#3D6B45" # deep sage, uppercase, letter-spaced
  forest (the DARK theme, the deck's forest, and .band-night):
    paper: "#0E2419"; sunk: "#0A1C13"; card: "#173A29"; raised: "#1D4532"; rule: "#24422F"
    ink: "#F3EEE2"; ink-2: "#C9D3C8"; ink-3: "#A3B2A6"; eyebrow: "#C9DCBC" (pale sage)
  action:
    light: accent "#1F3D2C" (forest pill, cream text "#FAF6EE"); accent-text "#2F5A35"; accent-soft "#E2EBD9"
    dark:  accent "#C9DCBC" (pale sage pill, forest text "#14261C"); accent-soft "#DFE8D6"
  the photo gate (fills with forest ink):
    very-sure: "#B9CFA8" (sage); not-sure: "#A8D1DF" (monsoon blue); new-or-risky: "#EF9E80" (terracotta)
  meaning (always with an icon and a word): go #2F6B3A, wait #7A4A1E (earth brown), stop #A83A21, ember (recall),
    carbon (dashed, sample data). On forest: go #9BD18A, wait #F2B59A, stop #F39478.
  the painter's palette (pastels of Bangladeshi fields; wash = band or tile, ink = AA text on it, leaf = art):
    butter (rice paste, a CREAM, not a yellow): wash #F3EEE4 / ink #5B4A36   (forest: wash #23302A, ink #E9E2D2)
    lotus (water-lily blush):   wash #F7E1DD / ink #8A2F3C / leaf #F0B9B4   (forest: wash #33212A)
    monsoon (rain sky):         wash #DEEBF2 / ink #22506A / leaf #A8D1DF   (forest: wash #152F39; = the gate's not sure)
    hyacinth (water hyacinth):  wash #E8E1F2 / ink #553F86 / leaf #C6B7E4   (forest: wash #262238)
    moss (young paddy, sage):   wash #E2EBD9 / ink #2F5A35 / leaf #B9CFA8   (forest: wash #18311F)
    terracotta (village clay):  wash #F6DFD1 / ink #8A3A1C / leaf #EF9E80   (forest: wash #35231A; = the gate's new or risky)
  map scale (--map-0..5): #E6ECDF #F3E4D6 #F2C3A4 #EDA383 #CF6F66 #8C3550 (sage, pale apricot, peach, terracotta, clay
    rose, deep lotus), forest ink on 0-4, cream on 5
  older notes below that say "mustard" or "gold" describe the v4 look: read forest (actions) and sage (on forest).
typography:
  display: Fraunces (variable, opsz 9-144, self-hosted, preloaded): headlines, the wordmark, big numbers (.figure)
  sans: Inter (variable, self-hosted, preloaded): everything you read or tap; eyebrows in Inter 650 caps, 0.15em
  bangla: Hind Siliguri 400/600/700 (self-hosted, unicode-range: loads only when Bangla appears)
  mono: Geist Mono (ids, hashes, receipt lines)
  fallbacks: size-adjusted Arial / Georgia / Nirmala UI (measured with fontTools), so the swap moves nothing (CLS 0)
radius: {doc: 3, ui: 12, frame: 22, pill: 999, sheet: "clamp(24px, 3.4vw, 44px)", drawer: 28}
art: the deck's own line art (public/art/*.webp, 6-185 KB): field lines and a gold ring (hero), a mustard-flower branch
  (page tops), a leaf corner (forest page heroes), a rice plant (footer), the leaf with gold detection corners (the phone)
motion: expo-out (.16,1,.3,1) for reveals and sheets; quint-out for UI; reduced motion: short fades only
hero: a story told by a field of leaves that plays by itself, each picture on its own pastel (Canvas 2D, lazy chunk, no
  WebGL); loader: the mark draws itself (index.html), on cream or dusk
meshes (v5): .mesh + .mesh-<pastel> (kit.css): three soft radial blobs of the pastels over the page colour, behind key
  sections; on a cream mesh ink-3 is #4F5952 and the gold-brown #7A4F0B (AA at the strongest point, contrast.mjs)
botanic background (v5): .botanic-bg (on a section) or .botanic-art (a layer inside one) + --branch | --rice | --corner |
  --flower | --leaf: the deck's line drawings in the corners, swaying a degree or two only while on screen
  (shell/botanicArt.ts sets data-art-on); still under reduced motion; paler on phones
---

# KrishiLoop design system: "Field Guide"

**Source:** the owner's own KrishiGuard AI deck (6 slides). The site takes its palette, fonts, layout language and line
art from it, so the deck and the product read as one thing.

**Layout language**
- **v5 (20 Nov, the owner: "still too much green, use some pastel colours"):** the home page and /about are cream with
  pastel meshes and the deck's line art; forest green is only the footer's deep accent; the dark theme is dusk
  (aubergine ink). The paragraph below is the v3 layout, kept for history.
- Forest-green bands alternate with cream sections (home: forest hero, cream product, forest "who it is for", cream
  system, forest "we asked AI first", cream measures, forest footer). `.band-night` is the forest band (in the dark
  theme it becomes the deepest green, so bands still alternate). `.kg-pagehero` opens a page as a forest band that runs
  up under the floating nav (/receipt, /trust, /proof).
- Gold-brown, uppercase, letter-spaced eyebrows (`.eyebrow`, `.label`); Fraunces headlines (`.t-*`).
- Cream cards with thin lines (`.surface`); dark rounded icon tiles with gold line icons (`.icon-tile`).
- Numbered 01 / 02 / 03 columns with a rule above (`.num-cols`, the hero's three problems, the product plates).
- Thin botanical line art as quiet decoration (`.botanic`, `.page-dawn`), never under text that must be read.

**Home, in the deck's order:** the hero (the Bangla name over a Fraunces wordmark, the promise "a crop doctor, farm
adviser and weather warning in every farmer's pocket, in Bangla", the two actions, and the leaf story beside them; see
"The hero" below), then the product: 01 Crop
Guardian (teacher-student, offline, the three-way gate with measured shares, the "where it looked" map), 02 Climate
Shield, 03 village disease radar, 04 precision savings, 05 Bangla voice and basic phones, 06 the officer and human
expert, 07 trust: the receipt anyone can check, and recall. The receipt print demo lives on /receipt and lower on home.

**Facts:** only VERIFIED rows of the fact register, with the row id in a code comment next to the number (A2 44.74% of
jobs in farming, A3 16.88M households, GL-14 Savary losses). The deck's BBS "45%" and Mohanty lab/field pair are not
in the register, so they are not on the site.

## Rules
- **Colour is reserved for meaning.**
  - Surfaces are cream or forest.
  - **Mustard** marks the primary action (one per screen), highlights and big numbers.
  - The photo gate has its own three fills (very sure mustard, not sure light blue, new or risky salmon), always with
    the words.
  - **Sprout** marks the moment something checks out.
  - **Ember** marks a recall.
  - Go, wait and stop are verdicts and decisions, always with an icon and a word.
  - Carbon (dashed) marks sample, recorded or replay data.
- **The painter's palette** (19 Nov v4) is how the page stops being all green, and it carries meaning too:
  - **Section bands** alternate: forest (hero, "who it is for"), cream (the product), monsoon wash (the system),
    aubergine (we asked AI first), cream (the bento), paper, moss wash (the honest status), a lotus card (the end).
  - **Each product plate and bento tile wears its own pastel**: crop doctor moss, weather monsoon, disease radar lotus,
    savings butter, voice hyacinth, officer terracotta; its number and rule take the pastel's ink.
  - **The map scale** (`--map-0`…`--map-5`) runs pale sage, butter, apricot, terracotta, clay rose, deep lotus.
  - **The gate**: not sure is the monsoon leaf, new or risky the terracotta leaf (the deck's own values).
  - Text on any wash is ink (or the wash's own ink); `npm run contrast` checks every pair in both themes.
  - Never an indigo-to-purple gradient: aubergine is one flat deep band.
- **Never colour alone.** Every state has an icon and a word.
- **Every visual carries data:** a real receipt, a real rule id, measured numbers. If a graphic could be swapped for a
  random glow, delete it.
- **Honesty is visible:** synthetic, recorded, replay and simulation labels sit on the thing they label.
- **Not text-heavy.** One idea per section: a label, a big title and at most one line, then the artifact.
- **Surfaces have jobs:**
  - **Glass** (`.glass`: blur 16 px, 1 px edge, layered inner light, a refracted rim) only for floating UI: the nav pill,
    the app's tab bar, drawers' handles, the Ctrl K palette, toasts, tags over imagery. Never under body text.
  - **Liquid pills** (`.btn-primary`, `LiquidButton`) for actions: ambient glow, a refracted top highlight, a wave fill
    on hover.
  - **Neu-depth** (`.neu`, `.neu-raised`, `.seg`) only for tactile controls: segmented controls, toggles, steppers.
  - **Spotlight cards** (`.surface` with `spotlight()`) for content.
  - **Paper** (`.paper-object`) for receipts and printed rules.

## The hero, v5 (builder Ho, 20 Nov): it plays by itself
The owner: "your animations don't look that premium, and it should auto swap". The hero is now one screen (nothing
pinned): cream in the light theme, dusk in the dark one, and the six pictures play by themselves, one every 4.8 s.
- **Playing:** the active dot fills as its picture's time runs out (a CSS animation; its end moves the story on). It waits
  while a mouse rests on the story, while a keyboard is in it, for 4 s after a touch, off screen and in a hidden tab. A
  visible pause / play button stops it for good (WCAG 2.2.2). Reduced motion: it starts paused, the pictures are stills.
- **Motion:** each change is one 2.2 s morph: the leaves set off in a wave from the left (like wind crossing the field),
  fly on eased (smootherstep) curved paths that lift toward the viewer and tumble, and land softly; a change mid-flight
  starts from where every leaf is, so nothing jumps. Two depth layers of big, soft, pre-blurred pastel leaves drift
  behind and in front at their own speeds and shift a little with the pointer (parallax).
- **Colour:** each picture has its pastel: butter (the field), lotus (the sick leaf), monsoon (rain), hyacinth (the map),
  moss (the receipt), terracotta (the loop). Six still wash layers crossfade (opacity), and a soft glow of the pastel
  glides to the picture's subject (a transform). On cream the leaves take deeper tones of the same pigments
  (`PALETTE_LIGHT` in story/shapes.ts); on dusk the pure pastels.
- **Caption:** the old line lifts away, the new one wipes in through a soft mask (left to right) and rises.
- **Art:** the deck's mustard-flower branch under the nav and a leaf branch low on the left (`.botanic-art`).
- **Budget:** unchanged (300 leaves at 30 fps on phones, 680 elsewhere, plus 20 to 42 depth leaves); the field starts as
  one short task (one picture; the rest and the blurred sprites in idle moments).

## The hero: a story told by leaves (builder H, 19 Nov v4, history)
The owner asked for leaves and branches that move and turn into new shapes, like the particle field in their UVERA
project, but with no WebGL. The hero is a forest band pinned for six stretches of scroll. Beside the headline (which
never moves or fades), a few hundred leaf sprites on a 2D canvas form one picture per stretch, with one plain line under
it: 01 a rice plant swaying (your field), 02 one leaf with a lesion and the crop doctor's gold corners, 03 a cloud, rain
and a bolt (the weather warning), 04 Bangladesh with three hot spots (the village disease map), 05 a receipt with a
stamp and a tick, 06 the KrishiLoop loop with the pastels orbiting it.

- **Files:** `features/home/story/steps.ts` (the six lines, first screen), `story/shapes.ts` and `story/field.ts` (the
  leaves: one lazy chunk, about 6 KB gzipped, loaded after the page's load event).
- **Motion:** each picture holds still for the first part of its stretch and morphs in the second, so a reader who stops
  always sees a whole picture; leaves fly on curved paths and tumble, staggered. The pointer pushes leaves like wind, a
  tap is a gust. The first visit's leaves blow in from the right.
- **Budget:** 300 leaves at 30 fps on phones, 680 elsewhere; the loop stops off screen and in a hidden tab.
- **Reduced motion:** no loop, no wind: each picture is drawn once, still, when its step comes.
- **Honesty and access:** the canvas is `aria-hidden` and labelled "Illustration: drawn leaves, not real data" (the hot
  spots are not reports); the six lines are a list for screen readers; dots are buttons ("Go to step 3: Weather
  warning"); "Skip the story" jumps past the band. The caption keeps a fixed height, so nothing shifts.

## The loader (index.html, builder H)
On the first page of a browser session, inline SVG and CSS (no JavaScript needed) draw the mark while the app's code
loads: the ring draws itself (stroke-dashoffset), the dot pops, a leaf sprouts from it. It leaves as soon as the page
has its headline (an h1 in `#root`), and after 0.9 s at the latest (gone by 1.2 s). `aria-hidden`, no pointer events, one
`role="status"` line ("Loading KrishiLoop", Bangla when the page is Bangla), removed once faded. Reduced motion: the mark
stands still and fades. A later page in the same session shows nothing.

## The kit (`src/ui/kit/`, `src/styles/kit.css`)

### Added on 19 Nov v4 (builder H)
| Piece | What it does |
|---|---|
| `autoTilt` (`ui/kit/autoTilt.ts`, loaded by `SiteLayout` for a desktop mouse only) | Any `[data-tilt]` element (and the home plates' art panels) leans toward the mouse: one delegated listener, CSS variables, no re-render. `data-tilt="4"` sets the largest lean. Off on touch, while dragging, and under reduced motion. |
| Link cards | `a.surface` lifts 3 px toward the hand on hover. |
| `.btn-secondary` | Fills with ink from below on hover, like the liquid pills. |
| `.seg` | The segment under the hand warms before it is chosen. |
| Home plates | The "open" pill fills with the plate's own pastel ink. |

### Added on 19 Nov (use these; P and R included)

| Component | API | What it does |
|---|---|---|
| `Drawer` | `<Drawer open onClose title subtitle? steps?={string[]} step?={n} footer? side?='auto'\|'bottom' wide? testId?>{content of step}</Drawer>` | Slide-out panel (900 px and up) or bottom sheet (phones) on the native `<dialog>`: focus trap, Escape, focus return, backdrop click. Swipe down from the grip or header to close on phones. With 2+ `steps`: a progress bar, "Step n of m · name", and each step slides in from the side it came from. Children render only while open. Use it for any "Book", "Report", "Set up" flow. |
| `Comparer` | `<Comparer before={node} after={node} beforeLabel? afterLabel? label? initial?={50} onChange? className="aspect-[4/3]">` | Drag-to-compare two layers (the leaf photo and the model's "where it looked" map; a field before and after rain). The after layer is clipped at the handle (clip-path). Keyboard: the handle is a slider (arrows 2 %, Page Up/Down 10 %, Home/End). |
| `TiltCard` | `<TiltCard max?={7} glare?={true} as?='div'\|'article'\|'li'\|'figure' className>` | CSS perspective tilt toward the mouse with a soft glare. Off on touch, pen and reduced motion. No re-render per frame. |
| `LiquidButton`, `LiquidLink`, `LiquidAnchor` | `tone?='accent'\|'glass'\|'ink' size?='md'\|'lg' arrow? magnetic? icon?` plus button / `to` / `href` props | The house pill: glow, highlight, wave fill on hover. `magnetic` wraps it in `Magnetic`. One `accent` per screen. |
| `Skeleton`, `SkeletonBlock` | `<Skeleton className lines? round?>`; `<SkeletonBlock className>{placeholders}</SkeletonBlock>` | Shimmer placeholder in the shape of what is coming. `SkeletonBlock` adds `aria-busy` and one "Loading" for screen readers. The shimmer stops under reduced motion. The CSS class `.skeleton` (ui.css) shimmers too. |

Reveal helpers: `data-reveal` (one element, `--i` for a 70 ms stagger) and **`data-stagger`** on a container (its children
rise one after another, 80 ms apart). Both are driven by one IntersectionObserver (`lib/reveal.ts`).

### Existing (unchanged APIs)

| Component | What it does | Source |
|---|---|---|
| `SplitWords` | masked word rise for display headlines | CSS |
| `WordCycler` | one phrase at a time | Motion |
| `Magnetic` | the CTA leans toward the mouse | React Bits Magnet, rebuilt |
| `NumberTicker` | counts up once in view, final value for screen readers | Magic UI |
| `AnimatedBeam` | a light along a real path between two elements | Magic UI |
| `BorderBeam` | a light running round a card | Magic UI, CSS offset-path |
| `Marquee` | an endless row | Magic UI, CSS |
| `FlickeringGrid` | canvas, about 12 fps, only on screen | Magic UI |
| `HoldButton` | hold to confirm (the officer's recall) | Emil Kowalski |
| `CommandPalette` | Ctrl K | — |
| `SmoothScroll` | Lenis, story pages only, never in app screens | — |
| `LoopMark` / `Wordmark` | the brand mark | — |
| `IphoneFrame`, `SignalBeam`, `TracingBeam`, `Timeline`, `Terminal`, `AnimatedList`, `CountUp`, `CountText`, `HyperText`, `ClickSpark` | as before | Magic UI, Aceternity, React Bits |

**Hooks:** `useOnScreen` (sets `data-offscreen`, every CSS loop inside pauses), `useSeenOnce`, `spotlight()`.

**Classes**

| Kind | Classes |
|---|---|
| Surfaces | `.surface`, `.glass`, `.neu`, `.neu-raised`, `.sheet-band`, `.band-night`, `.paper-object` |
| Textures | `.bg-rows` (paddy rows from above), `.bg-dawn` (mustard and paddy light), `.bg-grid`, `.bg-dots` |
| Type | `.t-display`, `.t-hero`, `.t-title`, `.t-head`, `.t-lead`, `.serif-i`, `.text-sheen`, `.figure` (big numbers), `.label`, `.mono` |
| Live dot | `.ping` |
| Motion | `.spin-slow`, `.press`, `.liquid`, `.tilt` |

**Primitives** (`ui.css`): pill `.btn` (`btn-primary` is the liquid mustard pill), pill `.chip` (`chip-go`, `chip-wait`,
`chip-stop`, `chip-carbon`), `.stamp`, `.paper`, `.panel`, `.seg` (neu); `ReceiptCard`, `Stamp`, `Segmented`, `Tabs`,
`Sheet`, `Toast`, `DataMark`.

## Pages
| Kind | Pages | Dials |
|---|---|---|
| Story pages | home `/`, `/receipt` | variance 8, motion 7, density 3; Lenis on; editorial asymmetric layouts (overlapping hero cards, magazine grid, sticky sidebars, staggered collages) |
| App screens | `/app`, `/officer`, `/verify`, `/trust`, `/proof`, `/about` | variance 4, motion 4, density 7; Motion only for UI state (tabs, sheets, verdicts) |

Every inner page opens under the deck's mustard-flower branch and field lines (`.page-dawn`, added by `SiteLayout`).
Any section can add the botanic background (`.botanic-bg botanic-bg--rice`, etc.) and a pastel mesh (`.mesh mesh-lotus`).

| Page | Layout |
|---|---|
| `/` | v5: the cream hero with the leaf story (plays by itself, six pictures, six pastels), the product magazine with a sticky index (scroll-spy) and seven plates in their own pastels, the map and tools strips, "Use it on your phone" (a hyacinth mesh: QR and copy link to /m), "who it is for" on a butter mesh with rice stalks, the system on a monsoon mesh, the aubergine "we asked AI first" band, the bento on a garden mesh, the receipt, the status on a moss mesh, the team strip (five arched portraits), the end card. |
| `/about` (v5) | Cream hero on a butter mesh with the branch art and the seal, "why" on a lotus mesh, the promises, the timeline, the team (portrait cards: arched photos on each person's pastel, names and roles exactly as the team gave them, `features/about/team.ts`), the invitation on a monsoon mesh. |
| `/receipt`, `/trust`, `/proof` | Open with a forest band (`.kg-pagehero`) under the nav; /proof has a glass numbered table of contents. |
| `/officer`, `/verify`, `/about` | Cream, Fraunces titles and display figures, gold eyebrows, the field art at the top. |
| footer | A forest band with the deck's rice plant, the big sentence and the two actions (plain links in liquid pills: the shell never loads Motion). |

### The farmer app on a phone (`/app`)
- Full screen: `100dvh`, safe areas (notch, dynamic island, home bar) through `env(safe-area-inset-*)`.
- A forest app bar (the deck's dark band, rounded at the foot) holding the site strip, the field and the language; the
  content on cream cards.
- A floating glass tab bar (pill) in thumb reach, 60 px targets, a sliding lozenge with a mustard edge.
- Installable PWA (manifest: standalone, portrait, theme colour, maskable icons, shortcuts to /app, /verify, /officer).
- Connected to the website: the same account-less session (local storage), deep links to `/verify`, `/v/CODE` and
  `/officer`, and a "Website" link back in the app header.
- 1024 px and up: the phone frame with the "behind the tap" rails.

### The phone app (`/m`, and the Android app): paper and ink (14 Dec, redone 15 Dec)

The owner called the first phone app "cheap, AI slop" (14 Dec), and the second pass still "AI slop" for its "gradient
colours list" (15 Dec). We then looked at what makes an interface read as a template, and four things were all over the
app: pastel gradient washes, glass blur, line icons on tinted rounded tiles, and small-caps labels. The skin in
`features/mobile/mobile-premium.css` (scoped to `.m-app`) now has none of them.

- **One sheet.** Cream paper, ink text, one forest action colour. Cards are paper with one hairline and one soft shadow
  (`--m-edge`, `--m-shadow`). No gradient washes, no blur.
- **Colour lives in one place per screen.** On Home it is the drawing of the field (`FieldScene.tsx`): flat paper-cut
  shapes, drawn for this field (rice in water, other crops on ridges), as tall as the growth stage, with rain only when
  the plan's forecast has rain. Elsewhere colour is only in marks that carry meaning: a stamp, a status dot, the action.
- **No icon tiles.** A pictogram or icon sits on the paper itself. The decision's pictogram is a paper badge on the
  drawing's lower edge.
- **Labels are words:** sentence case in the reading face (`.m-app .eyebrow`, `.m-app .chip`). The deck's small caps
  stay on the website.
- **Lists are ledger pages:** a figure, its words, a hairline (the field book, the field walk's count, also this week).
- **The app bar** is flat on the page: a quiet line (mark, week, language), then the crop as a large title on Home and
  one short line on the other tabs.
- **The dock** is a solid paper pill. One marker slides to the chosen tab (300 ms, drawer curve; none for a keyboard
  choice); "Check a leaf" is the raised forest button.
- **Sun mode** (`mobile-sun.css`, `lib/sun.ts`): black on white, solid edges, words one step larger. Pale greys and
  tints vanish in direct sun; this mode has none.
- **The website's Android band** tells one hard day in six lines of type on a ruled page (what goes wrong, what the app
  does), each with its real screen. No icons, no tiles.

Do not bring back gradient washes, glass, tinted icon tiles, small-caps labels, a tone per tab, or boxed rows in a card.

## Words (15 Dec: the owner could not understand the site)

The first copy was slogans made of fragments ("One loop, five steps.", "Recall a rule. Watch it spread.") and our own
words with no explanation. The Bangla translated them word for word. The rules now:

- Write a full sentence that says what the thing is and what the reader gets. No slogan fragments.
- Use our own words only with their meaning next to them: a *receipt* shows where the advice came from; advice that
  was wrong is *taken back* (the stamp still says Recalled); the app answers *alone* once officers have agreed with
  it often enough (never "gate"); it is *the software* that picks a rule (never "planner" or "engine").
- One word for one thing. English: Krishi officer, Officer desk, check (not verify), take back, sample, practice run
  (not simulation). Bangla: কৃষি কর্মকর্তা, কর্মকর্তাদের পাতা, যাচাই, বাতিল, আসল, সই, সূত্র, নমুনা, মহড়া, কিউআর কোড, এসএমএস.
- Bangla is written from the meaning, not from the English words, in the letters the Avro keyboard types.
- The app is one thing with one name: "the Android app" to download, and "the same app in your browser" for anyone
  without an Android phone. A button that says "app" leads to the download first.
- Do not change by hand: numbers and their sources, rule text, `ui.decision.*`, `ui.kind.*` and `fa.sms.template`
  (the server must say the same words; `services/reach/make_fixtures.py`), `fa.voice.recalledSay` and
  `fa.voice.invalidSay` (recorded clips match their exact text).
- A screen-reader name must contain the visible name (the wordmark is the Latin "KrishiLoop", also in Bangla).

## Motion rules (Emil Kowalski's framework)
- **Animate only transform and opacity;** clip-path and stroke-dashoffset only for small SVGs and the Comparer.
- **Easing:** ease-out for entering, ease-in-out for moving, linear only for loops.
- **Frequency decides duration.** Things seen 100 times a day (keyboard tools, list navigation) get no animation.
  Occasional things (drawers, verdicts) get 200-340 ms. Explanatory story motion may be longer.
- **Entrances:** never from `scale(0)`; start at 0.9-0.95 with opacity.
- **Hover:** gate it behind `(hover: hover) and (pointer: fine)`.
- **Loops pause off-screen** (`data-offscreen`) and under reduced motion.
- **No WebGL:** it lagged and added nothing. CSS 3D tilt is fine. Depth comes from parallax layers, glass and light.

## Performance
- Fonts: two preloads (Inter latin 48 KB, Fraunces latin opsz 67 KB), `font-display: swap`, size-adjusted fallbacks.
  Fraunces italic (81 KB), Inter latin-ext and Hind Siliguri (about 72 KB per weight) load on use (unicode-range).
- Art: webp, 6 KB to 185 KB; the hero art has a 1024 px and a 1700 px file (`srcset`).
- Images: webp or avif, none over 200 KB, `<picture>`/`srcset` where a phone would get a big one.
- Size ceilings: `npm run size` (scripts/bundle-size.mjs). Raise one only with the reason written next to it.

## Don'ts
- No indigo-to-purple gradients, no cyan glow on slate, no neon, robots, brains or decorative 3D.
- No glass under body text.
- Light theme, checked on the pixels on 15 Dec (the automated contrast check skips text that sits on a wash):
  - Glass inside a dark band (`.band-night`) keeps the dark glass. The light theme's white glass under light words
    could not be read.
  - Do not fade words with `opacity` to rank them. Use `text-ink-2` / `text-ink-3`, which are checked colours.
  - A secondary button's edge is 32% ink in the light theme; 18% vanished on cream.
- Bangla: every font stack that can show Bangla names Hind Siliguri (the mono stack too). Dictionary text uses the
  single characters the Avro keyboard types (য়, ড়, ঢ়, ো, ৌ); `i18n.test.ts` checks it. Never change the bytes of
  Bangla inside signed receipts, rule files or recorded data.
- A modal `<dialog>` must stay `position: fixed`. `.glass` sets `relative`, so a glass dialog needs its own rule
  (`dialog.palette`), or it opens at the top of the page.
- No number on screen that is not measured or sourced; synthetic and replay results say so next to the number.
- No em dashes in UI copy.
- Never say a receipt is "correct": it is Authentic, Recalled or Cannot verify.

## Third-party patterns
Rebuilt in our own code under their licences:
- Magic UI (MIT): NumberTicker, AnimatedBeam, BorderBeam, Marquee, FlickeringGrid, bento grid, AnimatedList,
  Terminal, CountUp/CountText, HyperText, an iPhone mockup in CSS (`IphoneFrame`), SignalBeam.
- Aceternity (free licence, no resale as a library): Timeline, Tracing Beam.
- React Bits (MIT + Commons Clause): Magnet, CountUp, ClickSpark.
- Emil Kowalski's hold-to-confirm (`HoldButton`) and drawer feel (`Drawer`: swipe velocity, resistance going up).

Libraries and fonts: Motion (MIT); Lenis (MIT); Fraunces (OFL); Inter (OFL); Hind Siliguri (OFL); Geist Mono (OFL);
Anek Devanagari (OFL); Tiro Bangla (OFL). Line art and the leaf illustration: the team's own KrishiGuard AI deck.

The owner's own projects (TakaResolve UVERA, ShadowAstra Atlas, ABRUBAB.github.io) set the house style: dials,
hairlines, the glass nav pill, split-word display type and one accent.
