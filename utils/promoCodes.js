// Promotional codes are in the format XX9-XXX-999 (story #2):
//  - the first digit indicates the discount percentage (3 = 30%),
//  - the next two digits are random,
//  - the final digit is a check digit equal to the sum of the other digits modulo 10.
//    e.g. AF3-FJK-41? -> 3 + 4 + 1 = 8 -> AF3-FJK-418

function randomLetter() {
  return String.fromCharCode(65 + Math.floor(Math.random() * 26));
}

function randomDigit(min = 0, max = 9) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function letters(count) {
  return Array.from({ length: count }, randomLetter).join('');
}

/**
 * Generate a valid promo code.
 * @param {number} [discountDigit] 1-9, drives the discount percentage.
 * @param {{ wrapCheckDigit?: boolean }} [options] when true, the digit sum is
 *   forced to 10 or more so the check digit only works via the modulo; when
 *   false (default), the sum stays below 10 and no wrap is needed.
 * @returns {{ code: string, discount: number }}
 */
export function generateValidPromoCode(discountDigit = randomDigit(1, 9), { wrapCheckDigit = false } = {}) {
  // discountDigit >= 1, so d2 = 9 always pushes the sum to 10+; d2 = 0 with
  // d3 capped keeps it below 10.
  const d2 = wrapCheckDigit ? 9 : 0;
  const d3 = wrapCheckDigit ? randomDigit() : randomDigit(0, 9 - discountDigit);
  const checkDigit = (discountDigit + d2 + d3) % 10;
  return {
    code: `${letters(2)}${discountDigit}-${letters(3)}-${d2}${d3}${checkDigit}`,
    discount: discountDigit * 10,
  };
}

/**
 * Generate a code with the right format but a wrong check digit.
 * @returns {string}
 */
export function generateInvalidPromoCode() {
  const { code } = generateValidPromoCode();
  const checkDigit = Number(code.at(-1));
  const wrongCheckDigit = (checkDigit + 1) % 10;
  return code.slice(0, -1) + wrongCheckDigit;
}
