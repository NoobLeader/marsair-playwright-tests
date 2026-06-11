// Path of the MarsAir instance under test. Override with MARSAIR_PATH to
// run the suite against a different instance:
//   MARSAIR_PATH=/another_instance npm test
export const INSTANCE_PATH = process.env.MARSAIR_PATH || '/damorn_udomchaiporn';

// Dropdown option labels. Flights leave every six months, in July and December,
// and trips for the next two years should be searchable (story #1).
export const SEASONS = {
  JULY: 'July',
  DECEMBER: 'December',
  JULY_NEXT_YEAR: 'July (next year)',
  DECEMBER_NEXT_YEAR: 'December (next year)',
  JULY_TWO_YEARS: 'July (two years from now)',
  DECEMBER_TWO_YEARS: 'December (two years from now)',
};

export const ALL_SEASON_OPTIONS = [
  'Select...',
  SEASONS.JULY,
  SEASONS.DECEMBER,
  SEASONS.JULY_NEXT_YEAR,
  SEASONS.DECEMBER_NEXT_YEAR,
  SEASONS.JULY_TWO_YEARS,
  SEASONS.DECEMBER_TWO_YEARS,
];

// Exact messages from the acceptance criteria (mission.html).
export const MESSAGES = {
  SEATS_AVAILABLE: 'Seats available! Call 0800 MARSAIR to book!',
  NO_SEATS: 'Sorry, there are no more seats available.',
  INVALID_SCHEDULE: 'Unfortunately, this schedule is not possible. Please try again.',
  promoApplied: (code, discount) => `Promotional code ${code} used: ${discount}% discount!`,
  promoInvalid: (code) => `Sorry, code ${code} is not valid`,
};
