# Amer Karim - Spaced Repetition

When each flashcard should come back, as a working page: the ease factor, the new interval, the date of the
next review, what is due today, and the days between two dates.

Every number on the page comes from `lib.js`, the same file the test suite runs.

## What it does

- **One card after an answer**: you rate the answer from 0 to 5. The ease factor moves by the usual formula
  (up 0.1 at a perfect answer, unchanged at 4, down 0.14 at 3, further down below that) and never falls
  under 1.3. A first pass comes back in 1 day, a second in 6, and after that the old interval times the new
  ease.
- **A failed card**: anything rated below 3 resets the card to tomorrow with its repetitions back to zero,
  which is the behaviour that keeps a forgotten card from disappearing for weeks.
- **What is due**: a deck of cards with their due dates, the cards due on a day (overdue ones included, new
  ones included) and how many that is.
- **Date arithmetic**: dates move in whole days, so months, year ends and the leap day in February 2028 take
  care of themselves.
- Refusals: a rating that is not a whole number from 0 to 5, a date not written as YYYY-MM-DD, a day count
  that is not a whole number, and an empty deck.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the ease factor, the interval, the due date and the deck, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/spaced-repetition.test.mjs` - the suite.

## License

MIT, Amer Karim.