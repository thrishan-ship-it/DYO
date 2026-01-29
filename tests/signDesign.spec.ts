import { test, expect, Page } from '@playwright/test';
import { SignDesignIFramePage ,SiteName} from '@pages/SignDesignIFramePage'; 
import { ShoppingCartPage } from '@pages/ShoppingCart'; 

test.use({ 
    browserName: 'chromium',
    headless: false, 
    viewport: null,
    launchOptions:{
        args:["--start-maximized"]
    }
}); 

// global timeout for each test
test.setTimeout(200000);

test.describe('Brady Sign Design Tool E2E Test (Optimized Firefox)', () => {

    let cartPage: ShoppingCartPage; 
    let designPage: SignDesignIFramePage;

    const loginUrl = 'https://www.bradyid.com/custom-sign-design-tool';
    const siteName: SiteName = 'bradyid';
    const TEST_MATERIAL = 'Plastic (B-401)';
    const TEST_SIZE = '10"H x 14"W';
    const TEST_ATTACHMENT = 'Emergency';
    const TEST_TEXT = 'AUTOMATION TESTING FOR BRADYSERVE SITE';
    const TEST_CATEGORY = 'COVID19';
    const TEST_QUANTITY = '3';
    const iframeSelector = '#bradyIFrame';

    test.beforeEach(async ({ page }) => {
 
        // Instantiate both Page Objects
        designPage = new SignDesignIFramePage(page,iframeSelector ,siteName);
        cartPage = new ShoppingCartPage(page); 
    });
    
    test('should successfully configure sign and add to cart', async ({ page }) => {
    console.log('=== TESTCASE : CONFIGURE SIGN & ADD TO CART ===');
    await designPage.navigate();
    await designPage.configureSign(TEST_MATERIAL, TEST_SIZE, TEST_ATTACHMENT);
    await designPage.setTextColorAndText(TEST_TEXT, TEST_TEXT.length);
    await designPage.selectGraphic(TEST_CATEGORY);
    await designPage.setQuantityAndAddToCart(TEST_QUANTITY);

    await expect(page).toHaveURL(/cart/i, { timeout: 20000 });
    console.log(`[${siteName}] Successfully navigated to cart page.`);
  });

    test('should show validation message if Add to Cart is clicked before adding text/graphics', async ({ page }) => {
        await designPage.navigate();
        console.log("TESTCASE : VALIDATION MESSAGE IS ADD TO CART IS  CLICKED BEFORE ADDING TEXT");
        console.log(`[${siteName}] Starting validation test...`);

        await designPage.addToCartButton.click();
        console.log(`[${siteName}] Clicked Add to Cart button.`);

        // Wait for the validation popup using the locator for bradyid
        await designPage.validationErrorPopup.waitFor({ state: 'visible', timeout: 15000 });
        await expect(designPage.validationErrorPopup).toBeVisible({ timeout: 5000 });
        console.log(`[${siteName}] Validation error popup is visible.`);

        // Optional: verify the text inside the popup
        await expect(designPage.validationErrorPopup).toHaveText(
            /Please complete all steps\. Then enter Quantity and click Add to Cart/i
        );
        console.log(`[${siteName}] Validation error message text verified.`);
    });
});
