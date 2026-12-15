# Android app, five new features and the premium app redesign (prompt library #12)

Two requests from the team lead on 14 Dec 2026, word for word, and what each produced. No optimised prompt was written
this time: Claude worked from the requests and the standing rules (`AGENTS.md`, the design contract in `apps/web/DESIGN.md`).

---

## A. The request (14 Dec 2026, verbatim)

> plz take the prev idea to unicorn chat and our conversation history. in our idea to unicorn , our product needs to have apk. for mobiles. proper mobile application. which farmers can use offline. also, this apk , we should be able to download from the website . also, you need to update the overall UI/UX design.. amke is million doller website. and need to add minuimun novel unique 5 new ideas and features... major. ones. sustainability, and robustness.

**What it produced**

- `apps/android/`: the Android app. A native shell serves the built phone app from inside the APK, so it runs with no
  internet. Built with the Android SDK's own tools (`build.sh`), no Gradle.
- The download on the website: the hero line, the top bar's phone panel, the home page's Android band and the phone
  app's Help tab (`apps/web/src/features/mobile/GetApp.tsx`; the facts come from `src/data/apk.json`).
- Five features, each small and real: pass the app on with no internet, the old-advice guard (and the re-check when the
  signal returns), the season record, the leaf diary, lite mode.

## B. The correction (14 Dec 2026, verbatim)

> app design look cheap and AI slop. this is not going to do. plz use more premium UI/elenets...and features...

**What it produced**

- `apps/web/src/features/mobile/mobile-premium.css`: the phone app redone as paper and ink. A quiet app bar with the
  crop as a large title, this week's advice as a ticket with a tear-off stub, grouped lists with hairlines instead of
  coloured blocks, a floating glass dock whose marker slides to the chosen tab.
- Haptic feedback, a launch mark and long-press icon shortcuts in the Android shell.
- On the website, the six generic feature cards became a list that drives a phone showing each feature's real screen.

**What was decided along the way, and why**

- The season record counts receipts only. No money, yield or carbon number: none is measured.
- The leaf diary's "spots" figure is the colour estimate, never the model, and says so on screen.
- A live in-page copy of the app (an iframe) was not used: the site sends `X-Frame-Options: DENY`, and that stays.

## C. The second correction (15 Dec 2026, verbatim)

> ok. but...did you add any new design improvements? i see you added gradiantcolors list of what we can do, which looks AI slop. also. i not see any new major features....or story or idea. the design needs improvement. the UI/UX needs improvements..you need to 1st analyze and research on wha can be added and improved , then you work. anyway...the risks or uncheaked things...make sure thry are cheaked. and our product is ready to go.

**What the analysis and research found**

- Four template patterns were all over the phone app and the website band: pastel gradient washes, glass blur, line
  icons on tinted rounded tiles, and small-caps labels. The first five features were small and sat in sub-tabs.
- Working offline is not new by itself (PlantVillage Nuru reads leaves on the phone). In the short search we ran
  (Nuru, Farmer.Chat, FarmChat) we found no description of advice whose proof is checked on the phone with no server,
  or of advice handed from the app to a button phone by SMS. It was a short search, not a survey.
- Field-app guidance for sunlight: pale greys and tints vanish, so use black on white, solid edges and larger targets.
- We found no standard that fixes how many leaves to sample, so the field walk only counts and never diagnoses.

**What it produced**

- One story, "built for the worst day in the field", and five larger features on it: the **field walk** (five leaves,
  one count), **checked on this phone** (the receipt's signature verified with no server), **send by SMS** (to a phone
  with no apps), **sun mode** (by the light sensor), and the **field book** (a ledger with the farmer's own "I did this").
- The phone app's look without the four patterns: a paper-cut drawing of the field on Home (`FieldScene.tsx`), ledger
  lists, plain labels, a solid dock (`mobile-premium.css`, `mobile-sun.css`; rules in `apps/web/DESIGN.md`).
- The website band tells that day in six lines of type on a ruled page, each with its real screen.
- The checks that had been left open were run (see `apps/android/README.md`, "Checked, and not checked").

