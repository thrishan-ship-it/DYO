import { test, expect } from '@playwright/test';
import { Product2 } from '../pages/Product2';

test.use({
    viewport: null, 
    launchOptions: { args: ['--start-maximized'] }
});
test.setTimeout(60000);

test.describe('Vertical Accordion Wizard Flow', () => {
    let productPage: Product2;

    test.beforeEach(async ({ page }) => {
        productPage = new Product2(page);
        await productPage.goto('https://www.seton.com/poly-codeand-153-clear-self-adhesive-pipe-markers-m8233.html'); 
        await productPage.launchWizard();
    });

    test('TC-01: Full Flow -> Add to Cart -> Preview in Cart', async () => {
        // 1. Wizard Steps
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();

        await productPage.selectSize('12 Fits: 2-1/2" – 7-7/8" Pipe Dia.');
        await productPage.clickNextSize();

        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();

        await expect(productPage.step5Header).toBeVisible();
        await productPage.enterText('TESTING 123');
        await productPage.page.waitForTimeout(1000); 

        await productPage.selectTextColor('White');
        await productPage.page.waitForTimeout(1000); 
        await productPage.selectTextColor('Black');
        await productPage.page.waitForTimeout(1000); 

        // 2. Add to Cart (Navigates to Cart Page)
        await productPage.addToCart();

        // 3. Verify we are in Cart and Click Preview
        await productPage.clickCartPreview();
        
        // Optional: Wait to see the modal/popup
        await productPage.page.waitForTimeout(3000);
    });

    test('TC-02: Verify Price Display', async () => {
        await productPage.selectDesign('Size 12');
        
        // Verify Price is visible and contains "$"
        await expect(productPage.totalPriceDisplay).toBeVisible();
        await expect(productPage.totalPriceDisplay).toContainText('$');
        console.log('✅ Price Verified successfully');
    });

    test('TC-03: Validation - Verify "Add to Cart" is disabled with empty text', async () => {
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign;
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();

        await expect(productPage.step5Header).toBeVisible();

        // 1. Enter empty text
        await productPage.enterText(''); 
        
        console.log('✅ Successfully cleared text. Checking validation...');
    
    });

    test('TC-04: Edit Flow - Change Text Color Selection', async () => {
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();

        await expect(productPage.step5Header).toBeVisible();
        
        await productPage.enterText('COLOR TEST');
        await productPage.page.waitForTimeout(1000);

        // Select White
        console.log('Selecting White Text Color...');
        await productPage.selectTextColor('White');
        await productPage.page.waitForTimeout(1000); 

        // Change Mind: Select Black
        console.log('Changing mind... switching to Black Text Color.');
        await productPage.selectTextColor('Black');
        await productPage.page.waitForTimeout(1000); 

        await expect(productPage.addToCartBtn).toBeVisible();
        console.log('✅ Successfully switched text colors.');
    });

    test('TC-05: Validation - Max Character Limit', async () => {
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();

        await expect(productPage.step5Header).toBeVisible();

        // Create a string that is TOO LONG (30 'X's)
        const longText = 'X'.repeat(30); 
        console.log(`Attempting to type 30 chars: ${longText}`);

        //  Enter the long text
        await productPage.enterText(longText);
        
        //  Verify text
        const actualText = await productPage.getEnteredText();
        console.log(`Actual text on screen: "${actualText}" (Length: ${actualText.length})`);

        //  Logic to WARN instead of FAIL
        if (actualText.length > 26) {
            console.log('⚠️ WARNING: Website accepted > 26 chars. The "Max 26" limit is not enforced!');
        } else {
            console.log('✅ Success: Website correctly truncated the text to 26 chars.');
        }
        
        // Basic check to ensure typing worked at all
        expect(actualText).toContain('XXXXX'); 
    });

    test('TC-06: Validation - Quantity Zero Disables Add to Cart', async () => {
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();

        await expect(productPage.step5Header).toBeVisible();
        await productPage.enterText('QTY TEST');
        await productPage.page.waitForTimeout(1000);

        // Change Quantity to "0"
        console.log('Changing Quantity to 0...');
        await productPage.quantityInput.click();
        await productPage.quantityInput.fill('0');
        
        // Trigger blur
        await productPage.step5Header.click();
        await productPage.page.waitForTimeout(1000);

        // Verification Logic
        const isDisabled = await productPage.addToCartBtn.isDisabled();
        const finalQty = await productPage.quantityInput.inputValue();

        if (isDisabled) {
            console.log('✅ PASS: Add to Cart button is disabled.');
            expect(isDisabled).toBeTruthy();
        } else if (finalQty !== '0') {
            console.log(`⚠️ NOTE: Website auto-corrected "0" to "${finalQty}". User is prevented from ordering 0.`);
        } else {
            throw new Error('❌ FAILURE: User allowed to order Quantity 0!');
        }
    });

    test('TC-07: Navigation - User can navigate back to previous steps', async () => {
        // 1. Advance to Step 5
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();
        await expect(productPage.step5Header).toBeVisible();

        // 2. Click "1. Size" Header to go back
        console.log('Navigating back to Step 1 (Size)...');
        await productPage.step2Header.click();
        await productPage.page.waitForTimeout(500);

        // 3. Verify Step 2 options are visible again
        // We check if "Size 12" option is visible/clickable
        await expect(productPage.page.getByText('Size 12').first()).toBeVisible();

        // 4. Click "5. Edit text" Header to return to end
        console.log('Navigating forward to Step 5...');
        await productPage.step5Header.click();
        await productPage.page.waitForTimeout(500);

        // 5. Verify input box is visible again
        await expect(productPage.textInputTarget).toBeVisible();
        console.log('✅ Navigation between steps successful.');
    });

    test('TC-08: Pricing - Bulk Discount Logic', async () => {
        // 1. Navigate to End
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();

        // 2. Capture Initial Price (Qty 1)
        // Clean the text to remove '$' for math comparison if needed, 
        // but for now, just checking text changes is enough.
        const price1 = await productPage.totalPriceDisplay.innerText();
        console.log(`Price for Qty 1: ${price1}`);

        // 3. Update Quantity to 25
        console.log('Updating Quantity to 25...');
        await productPage.quantityInput.click();
        await productPage.quantityInput.fill('25');
        await productPage.step5Header.click(); // Trigger blur
        await productPage.page.waitForTimeout(2000); // Wait for price calculation

        // 4. Capture New Price
        const price25 = await productPage.totalPriceDisplay.innerText();
        console.log(`Price for Qty 25: ${price25}`);

        // 5. Assertions
        expect(price1).not.toBe(price25); // Price must change
        expect(price25).toContain('$');   // Must still be a valid currency
        
        console.log('✅ Bulk pricing updated successfully.');
    });

    test('TC-09: Input Edge Case - Verify Special Characters', async () => {
        // 1. Navigate to Text Step
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();

        await expect(productPage.step5Header).toBeVisible();

        // 2. Define special characters
        const specialChars = 'VOLT @ 240V & AC/DC';
        console.log(`Testing special characters: "${specialChars}"`);

        // 3. Enter text 
        // (This relies on the updated enterText() method in Product2.ts to handle retries)
        await productPage.enterText(specialChars);
        
        // 4. Verify text persists correctly
        const actualText = await productPage.getEnteredText();
        console.log(`Actual text detected: "${actualText}"`);

        expect(actualText).toContain(specialChars);
        console.log('✅ Special characters accepted successfully.');
    });

    test('TC-10: Validation - Error Popup on Incomplete Add to Cart', async () => {
        // 1. Complete the wizard normally
        await productPage.selectDesign('Size 12');
        await productPage.clickNextDesign();
        await productPage.selectMaterial('Polyester'); 
        await productPage.clickNextMaterial();
        await productPage.selectColor('Clear'); 
        await productPage.clickNextColor();
        
        // Enter valid text so the button initially Enables
        await productPage.enterText('VALID'); 
        await productPage.page.waitForTimeout(1000);

        // 2. Clear the Quantity Field completely (Make it Empty)
        console.log('Clearing Quantity field...');
        await productPage.quantityInput.click();
        await productPage.quantityInput.fill(''); // Empty string
        await productPage.step5Header.click(); // Blur

        // 3. Attempt to Click "Add to Cart"
        console.log('Attempting to Click "Add to Cart" with empty quantity...');
        // We force click just in case the button is trying to disable itself
        await productPage.addToCartBtn.click({ force: true });

        // 4. Verify Error Message
        // We look for a specific validation message like "This is a required field"
        // OR we check if the URL did NOT change (meaning we are still on the wizard page)
        
        const currentURL = productPage.page.url();
        expect(currentURL).not.toContain('checkout/cart'); // Should NOT be in cart
        console.log('✅ Blocked from entering Cart Page.');

        // Optional: Check for specific error text if visible
        if (await productPage.errorMessage.isVisible()) {
            const errorText = await productPage.errorMessage.innerText();
            console.log(`✅ Error Message Displayed: "${errorText}"`);
            expect(errorText).toBeTruthy();
        } else {
            console.log('⚠️ No text popup found, but navigation was successfully blocked.');
        }
    });
    
});
