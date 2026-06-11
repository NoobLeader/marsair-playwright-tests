// One-off exploration: what does the app actually do with promo inputs the
// spec leaves undefined? Not part of the test suite.
const { chromium } = require('@playwright/test');
const BASE = 'https://marsair.recruiting.thoughtworks.net';
const PATH = process.env.MARSAIR_PATH || '/damorn_udomchaiporn';

const inputs = [
  ['uppercase (control)', 'AF3-FJK-418'],
  ['lowercase', 'af3-fjk-418'],
  ['padded with spaces', ' AF3-FJK-418 '],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [name, code] of inputs) {
    await page.goto(BASE + PATH);
    await page.locator('#departing').selectOption({ label: 'July' });
    await page.locator('#returning').selectOption({ label: 'December (two years from now)' });
    await page.locator('#promotional_code').fill(code);
    await page.getByRole('button', { name: 'Search' }).click();
    const text = (await page.locator('#content').innerText()).replace(/\s+/g, ' ').trim();
    console.log(`${name}: ${text}`);
  }
  await browser.close();
})();
