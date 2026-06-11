import { test, expect } from './fixtures.js';
import { SEASONS, ALL_SEASON_OPTIONS } from '../utils/constants.js';

test.describe('Story #1 - Basic Search flow', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('home page shows the search form', async ({ homePage }) => {
    await expect(homePage.departingSelect).toBeVisible();
    await expect(homePage.returningSelect).toBeVisible();
    await expect(homePage.promotionalCodeInput).toBeVisible();
    await expect(homePage.searchButton).toBeVisible();
  });

  test('departure dropdown offers July and December flights for the next two years', async ({ homePage }) => {
    await expect(homePage.departingOptions).toHaveText(ALL_SEASON_OPTIONS);
  });

  test('return dropdown offers July and December flights for the next two years', async ({ homePage }) => {
    await expect(homePage.returningOptions).toHaveText(ALL_SEASON_OPTIONS);
  });

  const validTrips = [
    { departing: SEASONS.JULY, returning: SEASONS.JULY_NEXT_YEAR, gap: 'exactly one year' },
    { departing: SEASONS.JULY, returning: SEASONS.DECEMBER_NEXT_YEAR, gap: 'one and a half years' },
    { departing: SEASONS.DECEMBER, returning: SEASONS.DECEMBER_NEXT_YEAR, gap: 'one year, December departure' },
    { departing: SEASONS.JULY, returning: SEASONS.JULY_TWO_YEARS, gap: 'two years' },
  ];

  for (const trip of validTrips) {
    test(`searching a valid trip (${trip.gap}) reports seat availability`, async ({ homePage, resultsPage }) => {
      await homePage.search({ departing: trip.departing, returning: trip.returning });

      await expect(resultsPage.heading).toBeVisible();
      // A valid search must end in exactly one of the two outcomes from the
      // acceptance criteria; which one depends on live seat inventory.
      await expect(resultsPage.anySeatsMessage()).toBeVisible();
    });
  }

  test('a trip with available seats shows the exact message from the spec', async ({ homePage, resultsPage }) => {
    // July -> December (two years from now) is known to have seats in this
    // instance, covering the happy-path message explicitly.
    await homePage.search({
      departing: SEASONS.JULY,
      returning: SEASONS.DECEMBER_TWO_YEARS,
    });

    // Seats are on offer for this trip...
    await expect(resultsPage.seatsAvailableHeadline).toBeVisible();
    // ...and the wording must match the acceptance criteria exactly:
    // "Seats available! Call 0800 MARSAIR to book!"
    await expect(resultsPage.seatsAvailableMessage).toBeVisible();
  });
});
