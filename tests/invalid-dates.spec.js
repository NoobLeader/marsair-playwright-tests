import { test, expect } from './fixtures.js';
import { SEASONS } from '../utils/constants.js';

test.describe('Story #4 - Invalid Return Dates', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  const invalidTrips = [
    { departing: SEASONS.JULY, returning: SEASONS.DECEMBER, reason: 'return is only six months after departure' },
    { departing: SEASONS.JULY, returning: SEASONS.JULY, reason: 'return is on the same flight as departure' },
    { departing: SEASONS.DECEMBER_NEXT_YEAR, returning: SEASONS.JULY, reason: 'return is before departure' },
  ];

  for (const trip of invalidTrips) {
    test(`rejects the schedule when ${trip.reason}`, async ({ homePage, resultsPage }) => {
      await homePage.search({ departing: trip.departing, returning: trip.returning });

      await expect(resultsPage.invalidScheduleMessage).toBeVisible();
    });
  }

  test('accepts the boundary case of a return exactly one year after departure', async ({ homePage, resultsPage }) => {
    await homePage.search({ departing: SEASONS.JULY, returning: SEASONS.JULY_NEXT_YEAR });

    await expect(resultsPage.invalidScheduleMessage).not.toBeVisible();
    await expect(resultsPage.anySeatsMessage()).toBeVisible();
  });
});

test.describe('Input validation - missing date selections', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  // The spec does not define a message for missing dates, but the app must
  // respond with a normal MarsAir page, never a raw server error.
  const incompleteSearches = [
    { name: 'no dates selected', search: {} },
    { name: 'a departure date only', search: { departing: SEASONS.JULY } },
    { name: 'a return date only', search: { returning: SEASONS.JULY_NEXT_YEAR } },
  ];

  for (const { name, search } of incompleteSearches) {
    test(`searching with ${name} responds with a MarsAir page, not a server error`, async ({ homePage, page }) => {
      await homePage.search(search);

      await expect(page.getByText('Internal Server Error')).not.toBeVisible();
      await expect(homePage.logoLink).toBeVisible();
    });
  }
});
