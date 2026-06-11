import { test, expect } from './fixtures.js';
import { SEASONS } from '../utils/constants.js';
import { generateValidPromoCode, generateInvalidPromoCode } from '../utils/promoCodes.js';

// All promo searches use the same valid trip so any failure is about the
// promo code handling, not the schedule. July -> December (two years from
// now) is known to have seats in this instance, ruling out the possibility
// that promo feedback is suppressed on sold-out searches.
const VALID_TRIP = { departing: SEASONS.JULY, returning: SEASONS.DECEMBER_TWO_YEARS };

// July -> July (next year) consistently reports sold out in this instance.
const SOLD_OUT_TRIP = { departing: SEASONS.JULY, returning: SEASONS.JULY_NEXT_YEAR };

test.describe('Story #2 - Promotional Codes', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  const specExamples = [
    { code: 'AF3-FJK-418', discount: 30 },
    { code: 'JJ5-OPQ-320', discount: 50 },
  ];

  for (const { code, discount } of specExamples) {
    test(`applies the spec example code ${code} with a ${discount}% discount`, async ({ homePage, resultsPage }) => {
      await homePage.search({ ...VALID_TRIP, promoCode: code });

      await expect(resultsPage.promoAppliedMessage(code, discount)).toBeVisible();
    });
  }

  // One deterministic test per discount digit (digit sums kept below 10),
  // so a failure pinpoints exactly which discount values the app rejects.
  for (let digit = 1; digit <= 9; digit++) {
    test(`applies a valid code with discount digit ${digit} (${digit * 10}%)`, async ({ homePage, resultsPage }) => {
      const { code, discount } = generateValidPromoCode(digit);

      await homePage.search({ ...VALID_TRIP, promoCode: code });

      await expect(resultsPage.promoAppliedMessage(code, discount)).toBeVisible();
    });
  }

  test('applies a valid code whose check digit wraps via modulo 10', async ({ homePage, resultsPage }) => {
    // Spec: "the final digit is equal to the sum of all other digits modulo
    // 10", with JJ5-OPQ-320 (5+3+2=10 -> 0) given as a valid example.
    const { code, discount } = generateValidPromoCode(3, { wrapCheckDigit: true });

    await homePage.search({ ...VALID_TRIP, promoCode: code });

    await expect(resultsPage.promoAppliedMessage(code, discount)).toBeVisible();
  });

  test('shows promo feedback even when the trip is sold out', async ({ homePage, resultsPage }) => {
    // The spec ties the promo message to "the search result" with no
    // exception for sold-out trips, so it must appear here too.
    const { code, discount } = generateValidPromoCode(3);

    await homePage.search({ ...SOLD_OUT_TRIP, promoCode: code });

    await expect(resultsPage.noSeatsMessage).toBeVisible();
    await expect(resultsPage.promoAppliedMessage(code, discount)).toBeVisible();
  });

  test('rejects a well-formed code with a wrong check digit', async ({ homePage, resultsPage }) => {
    const code = generateInvalidPromoCode();

    await homePage.search({ ...VALID_TRIP, promoCode: code });

    await expect(resultsPage.promoInvalidMessage(code)).toBeVisible();
  });

  test('rejects a code with an invalid format', async ({ homePage, resultsPage }) => {
    const code = 'NOT-A-CODE';

    await homePage.search({ ...VALID_TRIP, promoCode: code });

    await expect(resultsPage.promoInvalidMessage(code)).toBeVisible();
  });

  test('shows no promo feedback when the field is left empty', async ({ homePage, resultsPage }) => {
    await homePage.search({ ...VALID_TRIP, promoCode: '' });

    await expect(resultsPage.heading).toBeVisible();
    await expect(resultsPage.anyPromoMessage()).not.toBeVisible();
  });

  test.describe('input robustness', () => {
    // NOT acceptance tests: the spec does not define these behaviours, so no
    // assertion here may take a side on whether the input is valid. The only
    // contract asserted is "a non-empty code always gets *some* promo
    // feedback - accepted or rejected - and never crashes or is silently
    // ignored". Their purpose is to generate questions for the team; observed
    // behaviour is recorded under "Questions for the team" in the README
    // (probe: scripts/probe-promo-inputs.js). If the team defines the
    // expected behaviour, promote these into acceptance tests with exact
    // assertions.

    test('a lowercase valid code gets promo feedback', async ({ homePage, resultsPage }) => {
      await homePage.search({ ...VALID_TRIP, promoCode: 'af3-fjk-418' });

      await expect(resultsPage.anyPromoMessage()).toBeVisible();
    });

    test('a valid code with surrounding spaces gets promo feedback', async ({ homePage, resultsPage }) => {
      await homePage.search({ ...VALID_TRIP, promoCode: ' AF3-FJK-418 ' });

      await expect(resultsPage.anyPromoMessage()).toBeVisible();
    });

    test('an extremely long code is rejected gracefully', async ({ homePage, resultsPage, page }) => {
      await homePage.search({ ...VALID_TRIP, promoCode: 'A'.repeat(255) });

      await expect(page.getByText('Internal Server Error')).not.toBeVisible();
      await expect(resultsPage.heading).toBeVisible();
      await expect(resultsPage.anyPromoMessage()).toBeVisible();
    });
  });
});
