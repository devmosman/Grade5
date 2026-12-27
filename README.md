# Math Orbit • Grade 5

First-term revision PWA inspired by [Grad1](https://github.com/devmosman/Grad1). No build, server account or external scripts required.

- [School worksheet](sources/revision.pdf) and [model answers](sources/model-answer.pdf) are included unchanged.
- 154 questions across 18 lessons, Topics 3–6. Choose all, a topic or one lesson on the home page.
- Learn includes bilingual explanations and spoken examples. Practice gives hints, worked calculations and feedback. Speech depends on installed voices.
- Extra practice generates new numbers separately. Games include Memory Match, Math Puzzle, a 60-second race and topic battles. Daily rounds change at midnight in Riyadh.
- Full exams follow the selected sheet order. Mini exams use up to ten questions. Solutions appear at submission.
- Completed rounds save stars, recent results and school-question accuracy on the device. Leaving a round early discards it. Bonus questions do not change school mastery.

## Run and test

Run `python -m http.server 8012` at the repository root and open http://localhost:8012/ . Wait for Offline ready before disconnecting. For GitHub Pages serve main from the repository root over HTTPS. Increment CACHE in sw.js on releases and close existing tabs to activate updates.

Run `node check.cjs` for content and logic checks with a simulated DOM. For the separate browser suite install Python Playwright and its Chromium browser, start the server, then run `python test.py`. SITE can override the test URL.

## Content

data.js preserves the worksheet text, options, source page and zero-based key. lessons.js provides English lesson notes. math.js supplies Arabic guidance and three steps based on the operands. Estimates use compatible numbers, including 2400 ÷ 60 for 5.2-6 and 80 ÷ 5 for 6.2-7. The school comparison 3.1-6 has one correct option, A.
