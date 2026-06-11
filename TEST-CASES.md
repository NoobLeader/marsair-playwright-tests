# MarsAir — Test Cases

Human-readable list of the 38 automated test cases, mapped to the Playwright
suite. Status reflects the current state of the application under test:
**Pass** means the app meets the acceptance criteria, **Fail** means the test
is correct but the app has a bug (numbers refer to the bug log in
[README.md](README.md)).

Summary: **32 pass, 6 fail** — each failure documents a confirmed bug.

## Story #1 — Basic Search (`tests/search.spec.js`)

| ID | Test case | Expected result | Status |
|----|-----------|-----------------|--------|
| TC-01 | Open the home page | Search form is shown: departing select, returning select, promotional code field, Search button | Pass |
| TC-02 | Inspect the departing dropdown | Offers July and December flights for the next two years (plus an empty default) | Pass |
| TC-03 | Inspect the returning dropdown | Same options as the departing dropdown | Pass |
| TC-04 | Search a valid trip: July → July (next year), exactly one year apart | Results page reports either "Seats available!" or "Sorry, there are no more seats available." | Pass |
| TC-05 | Search a valid trip: July → December (next year), one and a half years apart | One of the two availability outcomes is shown | Pass |
| TC-06 | Search a valid trip: December → December (next year) | One of the two availability outcomes is shown | Pass |
| TC-07 | Search a valid trip: July → July (two years from now), two years apart | One of the two availability outcomes is shown | Pass |
| TC-08 | Search a trip known to have seats (July → December two years from now) | The exact spec message "Seats available! Call 0800 MARSAIR to book!" is shown | **Fail — bug 1** (message split in two lines with different wording) |

## Story #2 — Promotional Codes (`tests/promo-codes.spec.js`)

All promo tests run against a trip with available seats (July → December two
years from now) so failures are about code handling, not the schedule.

| ID | Test case | Expected result | Status |
|----|-----------|-----------------|--------|
| TC-09 | Enter spec example code `AF3-FJK-418` | "Promotional code AF3-FJK-418 used: 30% discount!" | Pass |
| TC-10 | Enter spec example code `JJ5-OPQ-320` | "Promotional code JJ5-OPQ-320 used: 50% discount!" | **Fail — bug 2** (rejected as not valid) |
| TC-11–TC-19 | Enter a generated valid code for each discount digit 1–9 (digit sums kept below 10) | Matching "X0% discount!" message for each | Pass (all 9) |
| TC-20 | Enter a generated valid code whose check digit wraps modulo 10 (digit sum ≥ 10) | Code accepted with its discount message | **Fail — bug 2** (modulo step missing) |
| TC-21 | Enter a valid code on a sold-out trip (July → July next year) | Sold-out message *and* promo feedback shown | **Fail — bug 3** (no promo feedback at all) |
| TC-22 | Enter a well-formed code with a wrong check digit | "Sorry, code … is not valid" | Pass |
| TC-23 | Enter a code with an invalid format (`NOT-A-CODE`) | "Sorry, code … is not valid" | Pass |
| TC-24 | Leave the promo field empty | No promo message of any kind on the results page | Pass |
| TC-25 | Enter a lowercase valid code (`af3-fjk-418`) | Some promo feedback (accept or reject — spec is silent) | Pass — accepted; logged as question 1 for the team |
| TC-26 | Enter a valid code with surrounding spaces (` AF3-FJK-418 `) | Some promo feedback, no crash | Pass — rejected but error shows the trimmed code; logged as question 2 |
| TC-27 | Enter a 255-character code | Rejected gracefully — a normal MarsAir page, no server error | Pass |

## Story #3 — Link to Home Page (`tests/navigation.spec.js`)

| ID | Test case | Expected result | Status |
|----|-----------|-----------------|--------|
| TC-28 | Open any page | The "Book a ticket to the red planet now!" tagline is shown prominently | Pass |
| TC-29 | Click the tagline | User lands on the home page with the search form | Pass |
| TC-30 | From a results page, click the MarsAir logo | User returns to the home page | Pass |
| TC-31 | From a results page, click the Back link | User returns to the home page | Pass |

## Story #4 — Invalid Return Dates (`tests/invalid-dates.spec.js`)

| ID | Test case | Expected result | Status |
|----|-----------|-----------------|--------|
| TC-32 | Search July → December (same year), return six months after departure | "Unfortunately, this schedule is not possible. Please try again." | Pass |
| TC-33 | Search July → July (same year), return on the same flight as departure | Schedule rejected with the same message | **Fail — bug 4** (normal results page shown) |
| TC-34 | Search December (next year) → July, return before departure | Schedule rejected with the same message | **Fail — bug 4** (normal results page shown) |
| TC-35 | Boundary: return exactly one year after departure (July → July next year) | Accepted — availability reported, no rejection message | Pass |

## Input validation — missing date selections (`tests/invalid-dates.spec.js`)

The spec defines no message for missing dates; the contract asserted is "a
normal MarsAir page, never a raw server error".

| ID | Test case | Expected result | Status |
|----|-----------|-----------------|--------|
| TC-36 | Search with no dates selected | MarsAir page shown, no "Internal Server Error" | Pass |
| TC-37 | Search with a departure date only | MarsAir page shown, no server error | Pass |
| TC-38 | Search with a return date only | MarsAir page shown, no server error | Pass |
