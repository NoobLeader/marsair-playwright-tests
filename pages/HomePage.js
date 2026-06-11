import { INSTANCE_PATH } from '../utils/constants.js';

export class HomePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.logoLink = page.getByRole('link', { name: 'MarsAir' });
    this.tagline = page.getByText('Book a ticket to the red planet now!');
    this.departingSelect = page.getByLabel('Departing');
    this.returningSelect = page.getByLabel('Returning');
    this.promotionalCodeInput = page.getByLabel('Promotional Code');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.departingOptions = this.departingSelect.locator('option');
    this.returningOptions = this.returningSelect.locator('option');
  }

  async goto() {
    await this.page.goto(INSTANCE_PATH);
  }

  /**
   * Fill the search form and submit it.
   * @param {{ departing?: string, returning?: string, promoCode?: string }} options
   *   departing/returning are option labels from SEASONS; omitted fields are left untouched.
   */
  async search({ departing, returning, promoCode } = {}) {
    if (departing !== undefined) {
      await this.departingSelect.selectOption({ label: departing });
    }
    if (returning !== undefined) {
      await this.returningSelect.selectOption({ label: returning });
    }
    if (promoCode !== undefined) {
      await this.promotionalCodeInput.fill(promoCode);
    }
    await this.searchButton.click();
  }
}
