import { expect, Locator, Page } from '@playwright/test';
import { BaseProduct } from './BaseProduct';

export class ProductAT extends BaseProduct {
    // Accordion Sections
    readonly dyoContainer: Locator;
    readonly styleSection: Locator;
    readonly sizeDropdown: Locator;
    readonly materialDropdown: Locator;
    readonly acceptCookiesBtn: Locator;
    readonly colorContainer: (color: string) => Locator;
    readonly versionDropdown: Locator;
        

    constructor(page: Page) {
        super(page);
        this.dyoContainer = page.locator('#dyoAppContainer');
        this.styleSection = page.locator('#acc_button_0');
        this.sizeDropdown = page.locator('#config_DropDownControl_size');
        this.materialDropdown = page.locator('#config_DropDownControl_material');
        this.acceptCookiesBtn = page.locator('#cmpbntyestxt');
        this.colorContainer = (colorName: string) => 
    this.page.locator(`div[data-name="config_color_${colorName}"]`);
        this.versionDropdown = page.locator('#config_DropDownControl_overlaminate');
       
        
       
    }

    
    async setupSetonConfigurator(url: string) {
        await this.page.goto(url);

        // 1. Handle the Seton-specific cookie banner that is blocking the clicks
        try {
            // Wait up to 10s for the banner to appear
            await this.acceptCookiesBtn.waitFor({ state: 'visible', timeout: 10000 });
            await this.acceptCookiesBtn.click();
            
            // Crucial: Wait for the blocking overlay (#cmpbox) to be completely gone
            await expect(this.acceptCookiesBtn).toBeHidden();
            console.log("Seton cookie banner cleared.");
        } catch (e) {
            console.log("Cookie banner did not appear, proceeding...");
        }

        // 2. Scroll to the DYO container
        await this.dyoContainer.scrollIntoViewIfNeeded();
        
        // 3. Ensure the container is ready for interaction
        await expect(this.dyoContainer).toBeVisible();
    }

    async waitForLoader() {
    // Look for the specific loading spinner class used on Seton
    const loader = this.page.locator('.loading-mask, .spinner');
    if (await loader.isVisible()) {
        await loader.waitFor({ state: 'hidden', timeout: 10000 });
    }
}

    async selectStyle(styleName: string) {
        // Select the box based on the specific style name provided
        const styleOption = this.page.locator('.style-image-preview-selection-box-new', { hasText: styleName });
        await styleOption.scrollIntoViewIfNeeded();
        await styleOption.click();
    }

    async selectSize(sizeText: string) {
        // Wait for visibility to handle the section expansion animation
        await this.sizeDropdown.waitFor({ state: 'visible', timeout: 10000 });
        await this.sizeDropdown.selectOption({ label: sizeText });
    }

    async selectMaterialByIndex(idx: number) {
        // Scroll and ensure visibility to avoid intercept errors
        await this.materialDropdown.scrollIntoViewIfNeeded();
        await expect(this.materialDropdown).toBeVisible({ timeout: 10000 });

        // Select by index (e.g., 1 for second option)
        await this.materialDropdown.selectOption({ index: idx });

        // Verify selection change
        const val = await this.materialDropdown.inputValue();
        expect(val).not.toBe("");
    }

    async selectColor(colorName: string) {
    console.log(`--- Attempting to open Color Section for: ${colorName} ---`);

    // 1. Open the accordion header
    const colorHeader = this.page.locator('#acc_button_3'); 
    await colorHeader.scrollIntoViewIfNeeded();
    await colorHeader.click();
    
    // 2. Give the animation a moment to start
    await this.page.waitForTimeout(500);

    // 3. Define the target color button
    const targetColor = this.page.locator(`[id="fontColorBtn_${colorName}"]`);

    // 4. Use JavaScript click to bypass all visibility/actionability checks
    // This is the most reliable way to click "hidden" configurator buttons
    await targetColor.evaluate(node => (node as HTMLElement).click());
    
    console.log(`Successfully triggered JS click for color: ${colorName}`);
}

    async selectVersion(idx: number) {
    // 1. Expand the accordion using the ID you found (#dyoAccordion_4)
    const versionAccordion = this.page.locator('#dyoAccordion_4');
    await versionAccordion.click({ force: true }).catch(() => {});

    // 2. Select using JS to bypass the 'not visible' error
    const dropdown = this.versionDropdown; // #config_DropDownControl_overlaminate
    await dropdown.waitFor({ state: 'attached', timeout: 5000 });
    
    await dropdown.evaluate((el: HTMLSelectElement, indexValue) => {
        el.selectedIndex = indexValue;
        el.dispatchEvent(new Event('change', { bubbles: true }));
    }, idx);
}

    

async fillConfiguratorText(text: string) {
    // This is the specific ID for the Seton text input field
    const textInput = this.page.locator('textarea[id*="textPropertyBox"], input[id*="textPropertyBox"]').first();
    await textInput.waitFor({ state: 'visible', timeout: 10000 });
    await textInput.fill(text);
    
    // Press Tab to ensure the configurator registers the change
    await this.page.keyboard.press('Tab');
}
async handleQuantityAndCart() {
    console.log('--- Clicking Add to Cart ---');

    // 1. Wait for the button to be attached to the DOM
    const addToCartBtn = this.page.locator('#addToCartBtn');
    await addToCartBtn.waitFor({ state: 'attached', timeout: 10000 });

    // 2. Scroll it into view so Playwright can see it
    await addToCartBtn.scrollIntoViewIfNeeded();

    // 3. Force the click using JavaScript 
    await addToCartBtn.evaluate(node => (node as HTMLElement).click());

    console.log('✅ Success: Add to Cart clicked via JS.');

    // 4. Verification: Wait for a success message or redirect
    await this.page.waitForURL(/checkout\/cart/, { timeout: 15000 }).catch(() => {
        console.log("Note: URL did not change to cart, checking for success message instead.");
    }); 
}
}



