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


## D. Four fixes after the first deploy (15 Dec 2026, verbatim)

> for bangla language font, use avro keyboard structure for proper bangla language sentence. In the section of a real expert when unsure looks a option of Count above the bar: call your officer collapse fix now properly.

> When we click on the search button from the bottom page, the search option appear only on the top of the page but we want appear it on instant place.

> In the bright mode some places color combination looks so brighty, we can't differentiate with others color.

**What was found, and what changed**

- **The officer plate** on the home page stacked its two rows on top of each other, so the back row's words showed
  half-cut. They are now two full rows (`home.css` `.pi-inbox`).
- **Search** is a native modal dialog, but the `.glass` class set `position: relative` on it, which un-fixes a modal:
  it opened at the top of the page, out of sight for anyone who had scrolled down. `dialog.palette` is now fixed
  (`kit.css`). The search and the officer inbox filter also compare typed text in one Unicode form, so Bangla typed
  with Avro matches either spelling.
- **Bangla.** Two things were measured in a real browser:
  - Bangla inside monospace text (dates, counts, sizes; on all ten pages checked) fell back to whatever font the
    device had. The mono stack now names Hind Siliguri, so all Bangla uses one font.
  - The dictionaries stored য়, ড় and ঢ় as a letter plus a dot. They draw the same (checked pixel for pixel in five
    fonts), but the Avro keyboard types them as one character, so copied text and searches did not match typed
    Bangla. The 18 Bangla dictionaries and the server's matching SMS words now use the single characters (1,414
    letters); a unit test keeps it so. **Not changed, on purpose:** Bangla inside signed receipts, rule files, the
    recorded sample data and the evaluation runs. Their bytes are hashed, signed or evidence.
  - This did not review the wording. The Bangla is still machine-written and needs a native reader.
- **Light theme.** Text contrast was measured on the pixels of 175 screens, because the automated check skips text
  that sits on a wash. The faults: glass inside a dark band was whitened by the light theme, so white words sat on
  near-white (the chatbot quote on the home page, and "Check a receipt" in the footer of every page); a secondary
  button's edge was 18% ink and vanished on cream; the third row of the inbox preview was faded to 56%; the tool
  tiles' second line was faded to 88%; a disabled button was faded to 45%. Each is fixed where it is defined. The
  palette itself is unchanged.

## E. Voice, one clear app, and plain words (15 Dec 2026, verbatim)

> yes. also in the mobile app, the voice recording is not working. its not even not asking for permission. also, the voice modle aslo not working proeprly. ....overall, the apps and websites most of the pages texts are zibrish and not meaningful and we don't understand anything from reading them. very confusing. plz update this....also, about the web app, why is there a different web app for mobile, then a different apk for mobile..?. also, know one eill understand this. they click on the app button and gose to web app

> ....its not even understandable that there is a seperate mobile apk.

**What was found, and what changed**

- **Voice in the Android app.** Android's WebView has the Web Speech names (`webkitSpeechRecognition`) but no speech
  service behind them, and no `speechSynthesis` at all. So a tap on the microphone said "The microphone is blocked"
  without Android ever being asked, and any text without a recorded clip could not be read aloud. The app (1.1) now
  has the `RECORD_AUDIO` permission and uses the phone's own recogniser and voice through `KrishiLoopNative`
  (`MainActivity.java`, `apps/web/src/lib/speech.ts`). Checked on the emulator; nobody has spoken to it yet.
- **One app.** The top bar's button is now "Get the app": the Android download first, then "No Android phone? Use the
  same app in your browser." The phone menu's button downloads the APK instead of opening the web version. "Farmer
  app" in the navigation is "Try the app". The home page's Android section is titled "KrishiLoop is an Android app.
  It works with no internet."
- **Plain words.** The English was slogans made of fragments ("One loop, five steps", "Recall a rule. Watch it
  spread.", "Five leaves, one count") and our own words with no explanation (receipt, recall, gate, engine, planner);
  the Bangla translated those word for word. The navigation, home page, phone app, farmer screens, weather, leaf
  photo, receipt check, tools, map and About were rewritten as full sentences that say what the thing is and what the
  reader gets, in both languages (`scratch`-side patches applied to `en.*.ts` and `bn.*.ts`). Rules for the next
  writer are in `apps/web/DESIGN.md`. Numbers, sources, rule text, the SMS template and the recorded-voice notices
  were not changed. **Not rewritten:** the Evidence, Photo AI accuracy and Officer desk pages (they only got the same
  Bangla words for officer, recall, signature and authentic). The Bangla is still machine-written.
