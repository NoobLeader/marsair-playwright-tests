# MarsAir — Playwright Test Suite

Automated UI tests for the MarsAir QA exercise
(https://marsair.recruiting.thoughtworks.net/damorn_udomchaiporn), covering the
four user stories in the [problem definition](https://marsair.recruiting.thoughtworks.net/mission.html).

## My approach

I read the four user stories first, then did an exploratory pass in the
browser to learn how the app actually behaves. From there I automated the
written acceptance criteria as Playwright tests, so every deviation from the
spec surfaces as a failing test rather than a note in a document. Where the
spec is silent I didn't guess an expected behaviour — those observations are
logged as questions for the team instead of bugs. The full test case list is
in [TEST-CASES.md](TEST-CASES.md).

## How to run

```bash
npm install
npx playwright install chromium
npm test               # headless run
npm run test:headed    # watch the browser
npm run report         # open the HTML report
```

**Expect 32 passed and 6 failed.** The failures are intentional: each one is
a test asserting the written acceptance criteria against a confirmed bug in
the application (see the bug log below). A fully green run would mean the
bugs were fixed.

## Project structure

```
playwright.config.js     baseURL, reporters, browser projects
pages/
  HomePage.js            search form page object
  SearchResultsPage.js   results page object + expected messages
utils/
  constants.js           instance path, season labels, spec messages
  promoCodes.js          valid/invalid promo code generator (check-digit math)
tests/
  fixtures.js            custom fixtures injecting the page objects
  search.spec.js         Story #1 — basic search flow
  promo-codes.spec.js    Story #2 — promotional codes + input robustness
  navigation.spec.js     Story #3 — links back to home page
  invalid-dates.spec.js  Story #4 — invalid return dates + missing-date validation
```

The suite targets the MarsAir instance set in `utils/constants.js`; point it
at a different one with `MARSAIR_PATH=/another_instance npm test`.

Tests assert the behaviour written in the acceptance criteria, so a failing
test means the application deviates from its spec — that is how the seeded
bugs below were found.

## Bugs found (last updated: 2026-06-11)

1. **The "seats available" message doesn't match the spec (story #1).**
   When a trip has seats, the page shows two separate lines: "Seats
   available!" and "Call now on 0800 MARSAIR to book!". The acceptance
   criteria ask for one message with different wording: "Seats available!
   Call 0800 MARSAIR to book!". A small difference, but customers calling
   "0800 MARSAIR" are following copy the spec never approved.
   Failing test: `a trip with available seats shows the exact message from
   the spec`. Filed in the MarsAir issue tracker as **issue #7**.

2. **Valid promo codes get rejected when their check digit wraps past 10
   (story #2).** The check digit should be the sum of the other digits
   modulo 10, but the app seems to skip the modulo. Any code whose digits
   sum to 10 or more is rejected as "not valid" — including `JJ5-OPQ-320`,
   which the spec itself uses as a valid example (5+3+2=10, so the check
   digit is 0). Codes that stay under 10 work fine at every discount level
   from 10% to 90%, which is how we narrowed it down to the modulo.
   Failing tests: `applies the spec example code JJ5-OPQ-320` and
   `applies a valid code whose check digit wraps via modulo 10`. Filed in
   the MarsAir issue tracker as **issue #3**.

3. **No promo feedback at all on sold-out searches (story #2).** Enter any
   code, valid or invalid, on a trip with no seats and the page says
   nothing about it. The spec puts the promo message on "the search
   result", and a sold-out page is still a search result. This one hid
   bug 2 for a while: our first promo tests ran against a sold-out trip
   and saw no feedback, which looked like the whole feature was broken.
   Failing test: `shows promo feedback even when the trip is sold out`.
   Filed in the MarsAir issue tracker as **issue #8**.

4. **Impossible schedules are accepted (story #4).** Booking a return on
   the same flight as the departure (July → July), or before the departure
   (December next year → July), just shows a normal results page. The spec
   wants "Unfortunately, this schedule is not possible. Please try again."
   Oddly, the six-month case (July → December) *is* rejected correctly, so
   the validation exists — it just misses these two cases.
   Failing tests: the two `rejects the schedule when...` tests. Filed in
   the MarsAir issue tracker as **issue #2**.

## Questions for the team (spec is silent, behaviour observed)

Found via the `input robustness` test group and `scripts/probe-promo-inputs.js`.
These are not logged as bugs because the acceptance criteria define no
expected behaviour — they need a product decision:

1. **Promo codes are accepted case-insensitively** (`af3-fjk-418` gets the 30%
   discount). Intentional?
2. **Whitespace is trimmed for display but not for validation**: entering
   ` AF3-FJK-418 ` (with spaces) is rejected, yet the error message shows the
   trimmed — and valid — code: "Sorry, code AF3-FJK-418 is not valid". The
   user sees their correct code declared invalid. Should input be trimmed
   before validation, or the message show the raw input?
3. **Should a sold-out search show promo feedback?** Currently logged as
   bug 3 on the reading that a sold-out page is still "the search result",
   but worth confirming the intended behaviour.

## Notes on test design

- **Page Object Model** keeps locators and form interaction in `pages/`,
  expected spec messages in `utils/constants.js`, and only behaviour in specs.
- **Seat availability is live inventory**, so valid-search tests assert that
  *one of* the two spec outcomes appears (`seats available` *or* `sold out`)
  rather than pinning a flaky value.
- **Promo check digit** is computed (`(d1 + d2 + d3) % 10`) so the suite can
  generate unlimited valid and invalid codes, not just the two spec examples.
- **Boundary case** (return exactly one year after departure) is covered as
  the edge between story #1 and story #4.
- **Loose vs strict locators**: tests where either outcome is fine match on
  the "Seats available!" headline only, while one dedicated test asserts the
  full spec wording — so the copy bug (#1) is reported by exactly one test
  instead of breaking unrelated ones.
- **Custom fixtures** (`tests/fixtures.js`) inject the page objects into every
  test, replacing repeated `beforeEach` construction boilerplate.
- **Robustness tests assert "some feedback", not specific wording**, for
  inputs the spec leaves undefined (lowercase codes, padded codes, oversized
  codes) — the contract is only that a non-empty code is never silently
  ignored.
