import { test, expect, Browser, Page, Locator } from '@playwright/test';
import { firefox } from '@playwright/test';

test('login test', async () => {
  test.setTimeout(400000); // 5 minutes timeout
  const browser: Browser = await firefox.launch({ headless: false });
  const page: Page = await browser.newPage();

  // Go to login page
  await page.goto("https://www.bradyid.com/custom-sign-design-tool", {
    waitUntil: 'load'
  });

const count = await page.locator('id=searchText').count();
if (count > 0) {
  console.log('Element present');

} else {
  console.log('No elements found');
}

await page.evaluate(() => {
  window.scrollBy(0, 600); // Scroll down by 600 pixels
});

const iframeId = 'bradyIFrame'
const iframeLocator = page.locator(`iframe#${iframeId}`);

//verification
await expect(iframeLocator).toBeVisible();
console.log(`Iframe with ID '${iframeId}' is now visible.`);

});

