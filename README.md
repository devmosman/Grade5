# Math Orbit • Grade 5

First-term math revision PWA (Topics 3–6), sister app of [Grad1](https://github.com/devmosman/Grad1). Plain HTML, CSS and JavaScript: no build, account or external scripts.

- **154 school questions** in 18 lessons. Text, options, order and key match the [worksheet](sources/revision.pdf) and the [model answers](sources/model-answer.pdf).
- **Learn** – a planet map. Each lesson shows the idea, then a worked example one step at a time with a picture (moving decimal point, area model, number line, sharing bars).
- **Practice** – rounds of ten, new questions first. After a wrong answer the child reads what probably went wrong and tries again. Only the first try counts.
- **Games** – Meteor Storm, Decimal Hunter, Box Builder, Math Rocket, Math Racing, Boss Battle, Shopping, Number Detective, Math Puzzle, Memory Match, Quick 10, and a daily challenge.
- **Exam** – sheet order, move back and change answers, saved after every tap, solutions at the end.
- **Rewards** – stars, ranks, ships, 3-star planets, badges, day streak, sounds. **Parents page** in Arabic.
- Progress stays on the device. Works offline after the first visit.

## Run and test
```
python -m http.server 8012      # then open http://localhost:8012/
node check.cjs                  # content: every sum in every solution, 7,200 generated questions
python test.py                  # browser: needs playwright and chromium
```

## Files
`data.js` school questions · `lessons.js` English rules · `math.js` Arabic rules, worked steps, pictures, wrong-answer tips · `app.js` screens, rounds, games, rewards · `sw.js` offline cache

Bump `CACHE` in `sw.js` on every release. Keep question ids and the storage keys `g5-progress`, `orbit-log`, `orbit-bonus` and `orbit-state` stable. Publish with GitHub Pages from `main` / root.
