import { test, expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { SignDesignIFramePage, SiteName } from '@pages/SignDesignIFramePage';

test.use({
  browserName: 'chromium',
  headless: false,
});

test.describe.serial('Bradyserve User Authentication Tests', () => {
  
  let loginPage: LoginPage;
  let designPage: SignDesignIFramePage;

  const loginUrl =
    'https://www.bradyserve.com/MyAccount/SignIn?returnUrl=%2Fcustom-sign-design-tool';
  const TEST_USERNAME = 'alpha';
  const TEST_PASSWORD = 'greenblue432';
  const TEST_MATERIAL = 'Plastic (B-401)';
  const TEST_SIZE = '10"H x 14"W';
  const TEST_ATTACHMENT = 'Emergency';
  const TEST_TEXT = 'AUTOMATION TESTING FOR BRADYSERVE SITE';
  const TEST_CATEGORY = 'COVID19';
  const TEST_QUANTITY = '3';

  const siteName: SiteName = 'bradyserve';
  const iframeSelector = 'iframe#DYOResponsive';

  test.beforeEach(async ({ page }) => {
    test.setTimeout(180000);
    loginPage = new LoginPage(page);
    designPage = new SignDesignIFramePage(page, iframeSelector, siteName);

    console.log('=== TESTCASE 1: LOGIN TO BRADYSERVE ===');
    await loginPage.navigate(loginUrl);
    await loginPage.signIn(TEST_USERNAME, TEST_PASSWORD);

    await page.waitForLoadState('load', { timeout: 20000 });
    await expect(page).toHaveURL(/custom-sign-design-tool/i, { timeout: 30000 });
    console.log(`[${siteName}] Login successful — landed on: ${await page.url()}`);

    const cookieBanner = page
      .locator('#truste-consent-button, #onetrust-accept-btn-handler, #YourCookieBannerID')
      .first();
    try {
      if (await cookieBanner.isVisible({ timeout: 5000 })) {
        await cookieBanner.click();
        console.log('Cookie consent accepted.');
      }
    } catch {
      console.log('No cookie banner detected.');
    }

    await expect(page.locator('h1.page-title')).toBeVisible({ timeout: 15000 });
    console.log('Design tool title visible.');

    console.log(`[${siteName}] Waiting for iframe to attach and be visible…`);
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 1200);
      await page.waitForTimeout(1000);
    }

    const iframeLocator = page.locator(iframeSelector);
    await iframeLocator.waitFor({ state: 'attached', timeout: 90000 });
    await expect(iframeLocator).toBeVisible({ timeout: 30000 });
    console.log(`[${siteName}] iframe#DYOResponsive is visible.`);
  });

  test('should successfully configure sign and add to cart', async ({ page }) => {
    console.log('=== TESTCASE 2: CONFIGURE SIGN & ADD TO CART ===');
    await designPage.configureSign(TEST_MATERIAL, TEST_SIZE, TEST_ATTACHMENT);
    await designPage.setTextColorAndText(TEST_TEXT, TEST_TEXT.length);
    await designPage.selectGraphic(TEST_CATEGORY);
    await designPage.setQuantityAndAddToCart(TEST_QUANTITY);

    const cartCountIcon = page.locator('#tst_cartLink span');
    await expect(cartCountIcon).toHaveText(/\d+/, { timeout: 30000 });
    console.log(`[${siteName}] Cart updated with count: ${await cartCountIcon.textContent()}`);

    await page.locator('#tst_cartLink').click();
    await expect(page).toHaveURL(/cart/i, { timeout: 20000 });
    console.log(`[${siteName}] Successfully navigated to cart page.`);
  });

test('should allow entering valid text in the text field ', async ({ page }) => {
  console.log('=== TESTCASE: TEXT FIELD VALIDATION IN IFRAME ===');

  // Wait for iframe to attach and be visible
  const iframeLocator = page.locator(iframeSelector);
  await iframeLocator.waitFor({ state: 'attached', timeout: 60000 });
  await expect(iframeLocator).toBeVisible({ timeout: 15000 });

  const frameHandle = await iframeLocator.elementHandle();
  const contentFrame = await frameHandle?.contentFrame();
  if (!contentFrame) throw new Error('❌ Could not get content frame.');

  // Wait for textarea to exist in DOM (may be hidden initially)
  const textInput = contentFrame.locator('#textPropertyBox_Text_widget_Front_1');
  await textInput.waitFor({ state: 'attached', timeout: 60000 });

  const textareaHandle = await textInput.elementHandle();
  if (!textareaHandle) throw new Error('Textarea handle not found');

  // Use single-object evaluate with explicit types to set text
  await contentFrame.evaluate(
    ({ el, text }: { el: Element; text: string }) => {
      const textarea = el as HTMLTextAreaElement;

      // Force visible
      textarea.style.visibility = 'visible';
      textarea.style.display = 'block';
      textarea.style.opacity = '1';

      // Clear and set text
      textarea.value = '';
      textarea.value = text;

      // Trigger Angular/JS events
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.dispatchEvent(new Event('change', { bubbles: true }));

      // Scroll into view
      textarea.scrollIntoView({ block: 'center' });
    },
    { el: textareaHandle, text: TEST_TEXT }
  );
  console.log(`Textarea updated with: "${TEST_TEXT}"`);

  // Verify the value
  const inputValue = await textInput.inputValue();
  expect(inputValue).toBe(TEST_TEXT);
  expect(inputValue.length).toBe(TEST_TEXT.length);
  console.log('Verified input value and length.');

  // --- Robust Next Step click using JS ---
  const nextStepBtnHandle = await contentFrame.locator('#acc_button_9').elementHandle();
  if (!nextStepBtnHandle) throw new Error('Next Step button not found');

  // Scroll into view first
  await contentFrame.evaluate((el) => el.scrollIntoView({ block: 'center' }), nextStepBtnHandle);

  // Click using JS (bypasses visibility/pointer issues)
  await contentFrame.evaluate((el) => (el as HTMLElement).click(), nextStepBtnHandle);
  console.log('Clicked Next Step button via JS.');


});



  test('should show validation message if Add to Cart clicked before adding text/graphics', async ({ page }) => {
    console.log('=== TESTCASE 4: VALIDATION MESSAGE CHECK ===');
    const frameLocator = page.frameLocator(iframeSelector);
    await frameLocator.locator('#addToCartBtn').click();
    const popupLocator = frameLocator.locator('.custom-alert-content');
    await expect(popupLocator).toBeVisible({ timeout: 15000 });
    console.log(`[${siteName}] Validation error popup is visible.`);
  });

  test('should disable Add to Cart when quantity is 0', async ({ page }) => {
    console.log('=== TESTCASE 5: SHOULD DISABLE ADD TO CART WHEN QUANTITY ZERO ===');
    const frameLocator = page.frameLocator(iframeSelector);
    const quantityInput = frameLocator.locator('#priceQuantityValue');
    await quantityInput.fill('0');
    await quantityInput.dispatchEvent('change');
    await page.waitForTimeout(500);
    const addToCartBtn = frameLocator.locator('#addToCartBtn');
    await expect(addToCartBtn).toBeDisabled({ timeout: 10000 });
    console.log(`[${siteName}] Verified: Add to Cart button is disabled when quantity is 0.`);
  });
});
