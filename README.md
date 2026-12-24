# Sok Sabay · សុខសប្បាយ

Khmer, the language of Cambodia, in small steps, in the browser. Free, no account, and it works offline from the second visit on.

**Live:** https://cveenstra.github.io/sok_sabay/

<p>
  <img src="docs/today.png" width="200" alt="Today on a phone: a krama on its loom, woven as far as the words are learned">
  <img src="docs/question.png" width="200" alt="A question with its answer: look srəy, madam">
  <img src="docs/letters.png" width="200" alt="Reading a syllable, at night">
</p>
<p><img src="docs/desk.png" width="616" alt="Today on a computer"></p>

## What it does

- **One thing on the screen at a time.** Every page fits the window, on a small phone as on a large screen. Nothing scrolls.
- **Words and sentences.** 527 words and 58 sentences, in 18 units with 159 short lessons. A lesson shows at most four new words before it asks.
- **Letters.** 33 consonants, 16 vowel signs, and the marks, feet and numbers around them, in 25 small sets. After each set you read real words that have only the letters you know, feet included.
- **Red and blue.** Khmer letters come in two series, and the series changes how a vowel is read. Letters of the a-series are red here, letters of the o-series blue, everywhere.
- **What you missed comes back**, at the end of the lesson and on a later day. The better you know a word, the longer it waits.
- **A picture of what you know.** A krama, the checked scarf of Cambodia, hangs on its loom. Every unit is a stretch of cloth, and every word you learn weaves a bit more of it. For each set of letters a tassel is knotted.
- **Your progress stays with you.** It is kept in the browser. You can save it to a file, and two copies can be joined without a loss. The same app inside claude.ai keeps it in your account.

| Unit | What is in it |
| --- | --- |
| Hello! | hello, thank you, sorry, the “yes” of men and of women, respectful greetings, “How are you?” |
| You & me | I and you, family words used as “you”, other people |
| Numbers | the digits ០ to ៩, 0 to 10, tens, hundreds, up to a million |
| Food & drink | rice, meat, fruit, drinks, the kitchen, tastes |
| Shopping | the market, prices, bargaining |
| Colors & clothes | ten colors, clothes and sizes |
| Family | parents, brothers and sisters by age, grandparents |
| Body & health | head to toe, feeling sick, the doctor and the pharmacy |
| Time | today and tomorrow, the clock, days, months |
| Weather & nature | rain and wind, sun and stars, rivers, mountains, rice fields |
| Getting around | directions, places, transport, travel |
| At home | rooms, things, plates and chopsticks |
| Animals | on the farm and in the wild |
| Work & school | jobs, the office, the classroom, languages |
| Feelings | glad, worried, tired, heart and mind |
| Little words | question words, this and that, and, or, but, not, already |
| Everyday verbs | want and know, talking, doing, moving |
| Describing things | big and small, new and old, easy and hard, how much |

Every word and reading was checked: [SOURCES.md](SOURCES.md) says against what, what was corrected and what was left out. If you speak Khmer and see a mistake, please [say so](https://github.com/cveenstra/sok_sabay/issues).

## Which phones can speak Khmer

The app speaks with the voice of the device. Android phones can have a Khmer voice: look for it in the settings for text-to-speech. iPhones, iPads, Macs and Windows computers have none. There the app has no buttons to listen and no questions to listen to, and says so under More, About. Everything else is the same. [SOURCES.md](SOURCES.md) has the lists that say this.

## How it is built

There is no build step. `index.html` loads the modules as they are, and GitHub Pages serves this folder.

| Folder | What is in it |
| --- | --- |
| `kit/` | The shell: frame, pages, steps, progress, offline copy, and the tools that check them. It knows no language, and is the same folder as in [Ivrit](https://github.com/cveenstra/ivrit), where it is made. |
| `js/` | The Khmer app. `sok-sabay.js` makes one frozen object from the course; the kit draws it. `engine.js` writes the questions, `kinds.js` shows them, `signs.js` knows the seven kinds of signs, `sheets.js` has the pages, `krama.js` the cloth, `words.js` Khmer in running text. |
| `css/sok-sabay.css` | Its face: colors by day and by night, how the threads cross, the frame around the writing. |
| `data/` | The course. Made by `scripts/build_data.py`. |
| `fonts/`, `icons/`, `sw.js`, `docs/*.png` | Made by scripts too. See the table below. |

The logic is pure. `next(app, state, action)` gives the next state, `view(app, state, frame)` gives the page as text, and every bit of chance comes from a seed. Only `kit/start.js` and the small files it uses touch the page, the clock, the storage and the network. What an app must give to the kit is written at the top of `kit/contract.js`.

## Run and check

```
npm ci
npx playwright-core install chromium   # once, for the last four checks
npm start                              # http://127.0.0.1:8080/sok_sabay/

npm test                               # the parts, the contract, fonts, colors, the cloth, the offline copy
node scripts/check-data.mjs            # the course data
node scripts/check-questions.mjs       # every question that the app can ask
npm run walk                           # every kind of screen, in twelve windows, by day and by night
npm run wider                          # the same with letters a little wider, as Linux and some phones set them
npm run every                          # every screen and every question there is, in three windows
npm run flows                          # what a person does: lessons, reloads, backups, offline, a new version
npm run guards                         # takes one guard out at a time: a check must fail each time
```

`BROWSER=webkit` before `npm run walk` or `npm run flows` does the same in the browser that iPhones have, and `BROWSER=firefox` in Firefox. They have to be there: `npx playwright-core install webkit firefox`.

The walker fails when anything scrolls, is cut, covered, torn or too small, lies under the notch of a phone, or is hard to read. GitHub runs all of this on every push (`.github/workflows/check.yml`).

Some files are made from others. A test fails while one of them is out of date, and says what to run:

| After a change to | run |
| --- | --- |
| any file of the site | `npm run worker` |
| words or other text | `npm run fonts`, if the font test says that a character is missing or never shown |
| `css/sok-sabay.css`, if it changes the colors of the cloth | `node scripts/build_icons.mjs`, then `npm run icons` |
| the look | `node scripts/build_pictures.mjs`, for the pictures above |

## Add a word

1. Write it into a file, one word on a line, and run `python3 scripts/fetch_wiktionary.py <file>`. That fetches its page from English Wiktionary and writes what it says to `scripts/source/verified.json`.
2. Add a line to `ITEMS` in `scripts/build_data.py`: id, Khmer, English, group, note. An id never changes later, because it stands in people's saved progress.
3. Put the word into a lesson in `UNITS`, in the same file. More than four new words are split into several lessons.
4. `python3 scripts/build_data.py` builds `data/` and the table in SOURCES.md. The reading comes from Wiktionary. A meaning that shares no word with those of Wiktionary stops the build.
5. Run the checks, then `npm run worker`.

A sentence goes into `SENTENCES`, in the same file, as a list of words of the course, its English, and where it is from. It joins the first lesson after which all of its words are known.

English is written as in America, in the lessons, the papers and the code. `npm test` names every word in British spelling.

## Publish

The live site is what is on `main`.

1. All checks are green, and `npm run worker` changes nothing.
2. Merge into `main`. GitHub Pages serves it a minute later.
3. Someone who has the app open gets the new version when they are not in a lesson. They lose nothing. Progress from the first version of the app is read as it is, and old links still open.

For a private copy inside claude.ai, `npm run artifact -- <new folder>` writes the files that belong there. It leaves out what only an installed app needs. It publishes nothing.

## The kit

`kit/` is not changed here. A change is made in [Ivrit](https://github.com/cveenstra/ivrit) first, checked there, and then the whole folder is copied. `node kit/tools/manifest.mjs --check` says if the copy is complete, and two apps have the same kit when the versions in `kit/MANIFEST.json` are the same. How another app takes the kit is written in the README of Ivrit. This app is the example for a script without spaces between its words, with signs above and below its letters.

## Licenses

Code: MIT. Course data: CC BY-SA 4.0. Fonts: SIL Open Font License 1.1. See [LICENSE](LICENSE) and [SOURCES.md](SOURCES.md).
