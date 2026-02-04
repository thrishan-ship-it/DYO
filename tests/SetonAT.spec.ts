import { test, expect } from '@playwright/test';
import { ProductAT } from '../pages/ProductAT';


test.describe('Seton.at Configurator End-to-End', () => {
    test.setTimeout(150000);

    test('Step 1: Handle Cookies and Select Style', async ({ page }) => {
        const productPage = new ProductAT(page);
        
        // FIX: Define the productUrl here so it can be used in the next line
        const productUrl = 'https://www.seton.at/brandschutzschilder-mit-text-wunsch-din-4066.html';
        
        // initializeConfigurator will handle both page.goto and handleCookies
        await productPage.setupSetonConfigurator(productUrl);

        
        // Step 1: Style
        const style = 'Brandschutzschild nach DIN 4066'; 
        await productPage.selectStyle(style);
        await productPage.clickNext(productPage.nextStepDesign);
        console.log("Style selected", {style});

        // Step 2: Size

        const size = '105 mm x 297 mm';
        await productPage.selectSize(size);
        await productPage.clickNext(productPage.nextStepSize);
        console.log("Size selected", {size});

        // Step 3: Material
        const secondOptionIndex = 1;
        await productPage.selectMaterialByIndex(secondOptionIndex);
        await productPage.clickNext(productPage.nextStepMaterial);
        console.log("Material step completed using index:", secondOptionIndex);

         await page.waitForLoadState('networkidle');

        //step 4: Color 
        await productPage.selectColor('Weiß');
        await page.waitForTimeout(1000);
        await productPage.clickNext(productPage.nextStepColor);

        //step 5: version 
        const FOptionIndex = 1;
        await productPage.selectVersion(FOptionIndex);
        console.log("selected version");
        await page.waitForTimeout(1000);
        await productPage.clickNext(productPage.nextStepVersion);
        console.log("Version step completed using index:", FOptionIndex);

        //step 6: Design 
        await productPage.clickNext(productPage.nextStepMounting);
        console.log(" Design step completed");

        // Step 7:  fill the text
        const myText = 'AUTOMATION TESTCASES';
        await productPage.fillConfiguratorText(myText);

        console.log("testing text complete.");
        await productPage.handleQuantityAndCart();
        console.log("product added successfully  to the cart");
    });
});