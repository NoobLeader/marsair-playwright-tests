import { test, expect } from './fixtures.js';
import { SEASONS, INSTANCE_PATH } from '../utils/constants.js';

const HOME_URL_PATTERN = new RegExp(`${INSTANCE_PATH}/?$`);

test.describe('Story #3 - Link to Home Page', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('the "Book a ticket to the red planet now!" tagline is shown prominently', async ({ homePage }) => {
    await expect(homePage.tagline).toBeVisible();
  });

  test('clicking the tagline takes the user to the home page', async ({ homePage, page }) => {
    await homePage.tagline.click();

    await expect(page).toHaveURL(HOME_URL_PATTERN);
    await expect(homePage.departingSelect).toBeVisible();
  });

  test('clicking the MarsAir logo on the results page returns to the home page', async ({ homePage, resultsPage, page }) => {
    await homePage.search({ departing: SEASONS.JULY, returning: SEASONS.JULY_NEXT_YEAR });
    await expect(resultsPage.heading).toBeVisible();

    await resultsPage.logoLink.click();

    await expect(page).toHaveURL(HOME_URL_PATTERN);
    await expect(homePage.departingSelect).toBeVisible();
  });

  test('the Back link on the results page returns to the home page', async ({ homePage, resultsPage, page }) => {
    await homePage.search({ departing: SEASONS.JULY, returning: SEASONS.JULY_NEXT_YEAR });
    await expect(resultsPage.heading).toBeVisible();

    await resultsPage.backLink.click();

    await expect(page).toHaveURL(HOME_URL_PATTERN);
    await expect(homePage.departingSelect).toBeVisible();
  });
});
