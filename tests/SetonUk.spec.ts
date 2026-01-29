import { test, expect } from '@playwright/test';
import { ProductUK } from '../pages/ProductUK'; 

 
   
test.describe('Seton UK Regression and Validation',  ( ) => {
    test.setTimeout(90000);

    test('Full UK Regression Flow', async ({ page }) => {
    const productPage = new ProductUK(page);

    
    await page.goto('https://www.seton.co.uk/custom-cctv-signs.html');
    
    // Use the inherited method to maximize and click "Customise it"
    await productPage.launchWizard();
    await productPage.handleCookies();

    // Step 1: Click Next directly (first design is default)
    console.log("design Images are being monitored selected");
    await productPage.clickNext(productPage.nextStepDesign);
    
    // Step 2: Select Size using the ProductUK method
    await productPage.selectSize('420 x 297 mm');
    await productPage.clickNext(productPage.nextStepSize);

    // step 3: Select material 
    await productPage.selectMaterial('Polypropylene Rigid Plastic');
    await productPage.clickNext(productPage.nextStepMaterial);

    //step 4:colour 
    await productPage.selectColor('Yellow');
    await productPage.clickNext(productPage.nextStepColor);

    //step 5:Mounting
    await productPage.selectMounting('Various - Available separately');
    await productPage.clickNext(productPage.nextStepMounting);
    console.log("Mounting-various available separately");

    // Step 6: Proceed to Text
    await productPage.completeTextScenario(
        'Automation Testing ',  // text1
        '10.5000',        // fontSize from your HTML options
        'Automation Test'   // text2
    );

    // Verify both fields are correctly filled
    await expect(productPage.firstTextField).toHaveValue('Automation Testing ');
    await expect(productPage.secondTextField).toHaveValue('Automation Test');
    
    // Verify the dropdown selected the correct value
    
    await productPage.addToBasketBtn.click();
        
        console.log('Add to Basket clicked successfully.');
    
});

test('Negative Test: Verify popup on incomplete flow', async ({ page }) => {
    const productPage = new ProductUK(page); 
    
    await page.goto('https://www.seton.co.uk/custom-cctv-signs.html');
    
    // 1. Handle prerequisites
    await productPage.handleCookies();
    await productPage.launchWizard();
    
    // 2. Explicitly wait for the button to be visible
    // If #addToCartBtn is correct, this will wait up to 20 seconds for it to appear
    await productPage.addToBasketBtn.waitFor({ state: 'visible', timeout: 20000 });

    // 3. Click to trigger the validation popup
    await productPage.addToBasketBtn.click();

    // 4. Verify the validation message from your HTML
    await productPage.handleValidationPopup(
        'Please complete all steps. Then enter Quantity and click Add to Cart'
    );
    
    console.log('Validation popup verified successfully.');
});
});
   