import { MESSAGES } from '../utils/constants.js';

export class SearchResultsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Search Results' });
    this.logoLink = page.getByRole('link', { name: 'MarsAir' });
    // Full message exactly as written in the acceptance criteria. NOTE: the
    // app currently renders "Seats available!" and "Call now on 0800 MARSAIR
    // to book!" as two paragraphs, deviating from the spec - see README bugs.
    this.seatsAvailableMessage = page.getByText(MESSAGES.SEATS_AVAILABLE);
    // Loose match on the headline only, for tests where either outcome is
    // acceptable and the exact wording is asserted elsewhere.
    this.seatsAvailableHeadline = page.getByText('Seats available!');
    this.noSeatsMessage = page.getByText(MESSAGES.NO_SEATS);
    this.invalidScheduleMessage = page.getByText(MESSAGES.INVALID_SCHEDULE);
    this.backLink = page.getByRole('link', { name: 'Back' });
  }

  /** Either of the two valid-search outcomes from story #1. */
  anySeatsMessage() {
    return this.seatsAvailableHeadline.or(this.noSeatsMessage);
  }

  promoAppliedMessage(code, discount) {
    return this.page.getByText(MESSAGES.promoApplied(code, discount));
  }

  promoInvalidMessage(code) {
    return this.page.getByText(MESSAGES.promoInvalid(code));
  }

  /** Any promo-related feedback at all, valid or invalid. */
  anyPromoMessage() {
    return this.page
      .getByText(/Promotional code .* used/)
      .or(this.page.getByText(/Sorry, code .* is not valid/));
  }
}
