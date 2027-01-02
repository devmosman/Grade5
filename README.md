# Grade 5 Orbit

Three subjects: **Math Orbit** (`index.html`), **Science Orbit** (`science.html`) and **English Orbit** (`english.html`). See [the plan](docs/plan.md).

## English

- **172 school questions** with the school's answers: the final practice sheet (149) and The Stormy Campout (23).
- **8 interactive lessons** (52 short screens): reading, prefixes, words, spelling, verbs, agreement, paragraphs.
- **Story reader**: read aloud at two speeds; after each answer the sentence that proves it lights up.
- Missing letters are tapped into place; paragraphs are built sentence by sentence.
- **6 games**: proof detective, word pairs and four one-minute games. Exam, review, worksheets and parents page as in science.
- The revision sheets without an answer key are not included yet. Progress is stored under `orbit-english`.

## Science

- **7 interactive lessons** (46 short screens: tap, sort, order, label) that follow the school lessons for Topics 2–4.
- **6 simulators**: dissolving, separating, change detective, mass balance, sky control room, water cycle machine. Predict, test missions, then read what was learned.
- **100 questions of the school's final practice sheet**, with its answers, plus 32 workbook-style questions. False statements must be corrected. Essays are never scored by the app: the child compares with the model answer and ticks a checklist.
- Exam in sheet order, saved after every change; spaced review; one-minute games; worksheets; Arabic parents page.
- Progress is stored under `orbit-science`, apart from math.

## Math

First-term math revision PWA (Topics 3–6), sister app of [Grad1](https://github.com/devmosman/Grad1). Plain HTML, CSS and JavaScript: no build, account or external scripts.

- **154 school questions** in 18 lessons. Text, options, order and key match the [worksheet](sources/revision.pdf) and the [model answers](sources/model-answer.pdf).
- **Learn** – a planet map. Each lesson shows the idea, then a worked example one step at a time with a picture (moving decimal point, area model, number line, sharing bars).
- **Practice** – rounds of ten, new questions first. After a wrong answer the child reads what probably went wrong and tries again. Only the first try counts.
- **Games** – Meteor Storm, Decimal Hunter, Box Builder, Math Rocket, Math Racing, Boss Battle, Shopping, Number Detective, Math Puzzle, Memory Match, Quick 10, and a daily challenge.
- **Exam** – sheet order, move back and change answers, saved after every tap, solutions at the end.
- **Rewards** – stars, ranks, ships, 3-star planets, badges, day streak, sounds. **Parents page** in Arabic.
- **Spaced review** – a missed question returns after 1 day and again after 3 more days, then counts as remembered.
- **Duel** – two players on one phone, face to face or side by side; the first to 5 wins.
- **Certificates** – one per topic and one for the term, with the child's name (saved on the device only), as a picture or on paper.
- **Worksheets** – from the Parents page: 12, 20 or 30 new questions by lesson or by weak spots, with an answer page.
- Progress stays on the device. Works offline after the first visit.

## Run and test
```
python -m http.server 8012      # then open http://localhost:8012/
node check.cjs                  # content: every sum in every solution, 7,200 generated questions
node check-science.cjs          # science content; add the two sheet texts to compare with the school PDFs
python test.py                  # math in the browser: needs playwright and chromium
python test-science.py          # science in the browser
node check-english.cjs          # English content; add the two sheet texts to compare with the school PDFs
python test-english.py          # English in the browser
```

## Files
`core.js` shared storage, sound, voice, review calendar · `study.js` the screens of science and English · `sci-*.js` science questions, lessons, simulators, settings · `eng-*.js` English sheet, explanations, lessons, stories and games · `data.js` school questions · `lessons.js` English rules · `math.js` Arabic rules, worked steps, pictures, wrong-answer tips · `app.js` screens, rounds, games, rewards · `extras.js` review, duel, certificates, worksheets · `sw.js` offline cache

Bump `CACHE` in `sw.js` on every release. Keep question ids and the storage keys `g5-progress`, `orbit-log`, `orbit-bonus` and `orbit-state` stable. Publish with GitHub Pages from `main` / root.
