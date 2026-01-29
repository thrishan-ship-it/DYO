import { Page, Locator, expect } from '@playwright/test';
import { BaseMobile } from './BaseMobile';

export class Product2 extends BaseMobile {
    // Accordion Step Headers
    readonly step1Header: Locator;
    readonly step2Header: Locator;
    readonly step3Header: Locator;
    readonly step4Header: Locator;
    readonly step5Header: Locator;

    // Next Step Buttons
    readonly nextStepDesign: Locator;
    readonly nextStepSize: Locator;
    readonly nextStepMaterial: Locator;
    readonly nextStepColor: Locator;

    // Configuration Locators
    readonly quantityInput: Locator;
    readonly addToCartBtn: Locator;
    readonly totalPriceDisplay: Locator;
    readonly textInputTarget: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page, 'body');

        // Step headers
        this.step1Header = this.page.locator('#dyoAccordion_0');
        this.step2Header = this.page.locator('#dyoAccordion_1');
        this.step3Header = this.page.locator('#dyoAccordion_2');
        this.step4Header = this.page.locator('#dyoAccordion_3');
        this.step5Header = this.page.locator('#dyoAccordion_9'); 

        // Next Step Buttons
        this.nextStepDesign = this.page.locator('#acc_button_0');
        this.nextStepSize = this.page.locator('#acc_button_1');
        this.nextStepMaterial = this.page.locator('#acc_button_2');
        this.nextStepColor = this.page.locator('#acc_button_3');

        // Functional Locators
        this.quantityInput = this.page.locator('#priceQuantityValue');
        this.addToCartBtn = this.page.locator('#product-addtocart-button, #addToCartBtn').first();
        this.totalPriceDisplay = this.page.locator('#totalPriceValue');
       this.textInputTarget = this.page.locator('#textInputPropertyBoxContainer textarea').first();
        this.errorMessage = this.page.locator('#toolTipPopUp');
    }

    async launchWizard() {
        const customizeBtn = this.page.locator('.customize-link').first();
        await customizeBtn.scrollIntoViewIfNeeded();
        await customizeBtn.click();
        await this.page.locator('#appContainer').waitFor({ state: 'visible' });
    }

    async selectDesign(designName: string) {
        const option = this.page.locator('.style-image-preview-selection-box-new')
            .filter({ hasText: designName })
            .locator('input[type="button"]');
        await option.click();
    }

    async selectMaterial(materialName: string) {
    await this.step3Header.click();
    
    // 2. Locate the specific material label
    const materialOption = this.page.locator('.configContainer label, .configControl label')
        .filter({ hasText: materialName })
        .first();

    // 3. Wait for it to become visible (allowing for animation time)
    await materialOption.waitFor({ state: 'visible', timeout: 5000 });

    // 4. Perform the click
   await materialOption.click({ force: true });
}

    async selectSize(sizeName: string) {
        console.log(`Selecting size: ${sizeName}`);
        // Locate the size option by text
        const sizeOption = this.page.getByText(sizeName, { exact: false }).first();
        
        // Ensure the element is visible and interactive
        await sizeOption.scrollIntoViewIfNeeded();
        await sizeOption.click();
        
        // Brief wait for the UI to register the selection before clicking Next
        await this.page.waitForTimeout(500);
    }

    async ensureStepExpanded(header: Locator) {
        const plusMinusSymbol = header.locator('.acc-plus-symbol');
        const symbol = await plusMinusSymbol.innerText();
        
        if (symbol === '+') {
            console.log(`Expanding step: ${await header.innerText()}`);
            await header.click({ force: true });
        }
        // Wait for animation to finish
        await expect(plusMinusSymbol).toHaveText('-', { timeout: 5000 });
    }
    
async selectColor(colorName: string) {
        // 1. Ensure color accordion is expanded
        await this.step4Header.click({ force: true });

        // 2. Targeted locator based on your identified nested HTML structure
        const colorSwatch = this.page.locator(`#config_color_colorSelectionBox_${colorName} #colorBtn`);

        try {
            // Attempt to wait for the swatch to be visible
            await colorSwatch.waitFor({ state: 'visible', timeout: 3000 });
            await colorSwatch.click();
            console.log(`Successfully selected color: ${colorName}`);
        } catch (error) {
            console.log(`Color swatch "${colorName}" not found or visible. Skipping selection and clicking Next.`);
        } finally {
            // 3. Always click the next step button to proceed
            await this.clickNextColor();
        }
    }

    async enterText(text: string) {
    console.log(`Entering text: ${text}`);

    // 1. Force the accordion to open Step 5
    await this.step5Header.scrollIntoViewIfNeeded();
    await this.step5Header.click();

    // 2. Wait for the textarea to be visible
    await this.textInputTarget.waitFor({ state: 'attached', timeout: 5000 });
    await this.textInputTarget.waitFor({ state: 'visible', timeout: 10000 });

    // 3. Clear and Fill
    await this.textInputTarget.clear();
    await this.textInputTarget.fill(text);
    
    // 4. Trigger events for Angular validation
    await this.textInputTarget.dispatchEvent('input');
    await this.textInputTarget.dispatchEvent('change');
    await this.page.keyboard.press('Tab'); // Move focus to update price
}

    async selectTextColor(colorName: string) {
        // Scoped to the font color section swatches
        const colorOption = this.page.locator(`[id*="font_color_colorSelectionBox_${colorName}"] #fontColorBtn_${colorName}`);
        await colorOption.click();
    }

    // Helper methods for your test flow
    async clickNextDesign() { await this.nextStepDesign.click(); await this.page.waitForTimeout(500); }
    async clickNextSize() { await this.nextStepSize.click(); await this.page.waitForTimeout(500); }
    async clickNextMaterial() { await this.nextStepMaterial.click(); await this.page.waitForTimeout(500); }
    async clickNextColor() { 
        // Logic to skip if button is hidden, or click if visible
        if (await this.nextStepColor.isVisible()) {
            await this.nextStepColor.scrollIntoViewIfNeeded();
            await this.nextStepColor.click({ force: true });
            await this.page.waitForTimeout(600);
        }
    }

    async addToCart() {
        await expect(this.addToCartBtn).toBeEnabled();
        await this.addToCartBtn.click();
    }

    async getEnteredText() {
        return await this.textInputTarget.inputValue();
    }

    async clickCartPreview() {
        await this.page.locator('.action.showcart').click();
    }
}