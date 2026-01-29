import { Locator, Page, expect, FrameLocator,Frame } from '@playwright/test';

// Define which sites are allowed
export type SiteName = 'bradyid' | 'bradyserve';

export class SignDesignIFramePage {
    readonly page: Page;
    readonly iframeLocator: FrameLocator;

    // --- Configuration Locators ---
    readonly stylePreview: Locator;
    readonly materialDropdown: Locator;
    readonly sizeDropdown: Locator;
    readonly attachmentDropdown: Locator;
    readonly nextStepButton: (id: string) => Locator;

    // --- Color & Text Locators ---
    readonly whiteColorButton: Locator;
    readonly textAreaInput: Locator;

    // --- Graphic Locators ---
    readonly graphicChangeButton: Locator;
    readonly categoryDropdown: Locator;
    readonly graphic31Button: Locator; 
    readonly saveGraphicButton: Locator;
    readonly finalCanvasGraphic: Locator;
    readonly graphicModalContainer: Locator; 

    // --- Quantity & Checkout Locators ---
    readonly quantityInput: Locator;
    readonly addToCartButton: Locator;
    readonly tooltipNoButton: Locator;

    // --- IFrame Root ---
    readonly iframeRoot: Locator; 
    readonly site!: SiteName;

    //validation and loaders 
    readonly validationErrorPopup: Locator;
    readonly preloaderSpinner: Locator;

    constructor(page: Page,iframeSelector: string , site: SiteName) {
        this.page = page;
        this.iframeLocator = page.frameLocator(iframeSelector);
        this.iframeRoot = page.locator(iframeSelector); 
        this.site = site;

        // Configuration
        this.stylePreview = this.iframeLocator.locator('[id="ANSI Horizontal_stylePreview"]');
        this.materialDropdown = this.iframeLocator.locator("#config_DropDownControl_material");
        this.sizeDropdown = this.iframeLocator.locator("#config_DropDownControl_size");
        this.attachmentDropdown = this.iframeLocator.locator("#config_DropDownControl_attachment");
        this.nextStepButton = (id: string) => this.iframeLocator.locator(`[id="${id}"]`);

        // Color & Text
        this.whiteColorButton = this.iframeLocator.locator('#config_color_colorSelectionBox_White .color-button');
        this.textAreaInput = this.iframeLocator.locator('#textPropertyBox_Text_widget_Front_1');

        // Graphic
        this.graphicChangeButton = this.iframeLocator.locator('#pictoChangeButton_Picto_widget_Front_1');
        this.categoryDropdown = this.iframeLocator.locator('#pictoCategoryDropdown');
        this.graphic31Button = this.iframeLocator.locator('div[id$="_COVID19_pictoImagePreviewBox"]').first();
        this.saveGraphicButton = this.iframeLocator.locator('[id="pictoSaveButton"]');
        this.finalCanvasGraphic = this.iframeLocator.locator('#Picto_widget_Front_1'); 
        this.graphicModalContainer = this.iframeLocator.locator('#button');

        // Quantity & Checkout
        this.quantityInput = this.iframeLocator.locator('#priceQuantityValue');
        this.addToCartButton = this.iframeLocator.locator('#addToCartBtn');
        this.tooltipNoButton = this.iframeLocator.locator('#tool-tip-no');
        this.preloaderSpinner = this.iframeLocator.locator('#preloaderSpinContainer'); 
 
    

        //SWITCH CASE
        switch (site) {
            case 'bradyid':
               this.validationErrorPopup = this.iframeLocator.locator('.custom-alert-content .custom-alert-data-content')
                break;
            case 'bradyserve':
                this.validationErrorPopup = this.iframeLocator.locator('.custom-alert-content');
                break;
            default:
                throw new Error(`Unknown site: ${site}. Cannot set locators.`);
        }
    }

    async navigate() {
    const url =
        this.site === 'bradyserve'
            ? 'https://www.bradyserve.com/custom-sign-design-tool'
            : 'https://www.bradyid.com/custom-sign-design-tool';

    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
        
        // Wait for the iframe element to appear on the page
        await this.iframeRoot.waitFor({ state: 'visible', timeout: 15000 });

        // Scroll down to ensure iframe content is in view
        await this.page.evaluate(() => window.scrollBy(0, 600));
        
        // Add stabilization wait for iframe content to render 
        await this.page.waitForTimeout(1000);
    }

    async getIframeFrame() {
    await this.iframeRoot.waitFor({ state: "visible", timeout: 15000 });
    const frame = await this.iframeRoot.contentFrame();
    if (!frame) throw new Error("❌ iframe contentFrame() returned null");
    return frame;
}

    async configureSign(material: string, size: string, header: string) {
        await this.stylePreview.click({ timeout: 60000, force: true }); 
        await this.nextStepButton('acc_button_0').click();

        await this.materialDropdown.selectOption({label:material});
        await this.preloaderSpinner.waitFor({ state: 'hidden', timeout: 30000 });
        await this.nextStepButton('acc_button_2').click();

        await this.sizeDropdown.selectOption({ label: size });
        await this.preloaderSpinner.waitFor({ state: 'hidden', timeout: 30000 });
        await this.nextStepButton('acc_button_1').click();

        await this.attachmentDropdown.selectOption({ label: header });
        await this.preloaderSpinner.waitFor({ state: 'hidden', timeout: 30000 });
        await this.nextStepButton('acc_button_6').click();
    }
    
   async setTextColorAndText(text: string, minLength: number) {
    await this.whiteColorButton.click();
    await this.nextStepButton('acc_button_3').click();

    // Clear existing text completely
    await this.textAreaInput.click({ force: true });
    await this.textAreaInput.press('Control+A');
    await this.textAreaInput.press('Backspace');

    // Type the new text
    await this.textAreaInput.type(text, { delay: 50 });

    // Read what the site actually accepted
    const finalValue = (await this.textAreaInput.inputValue()).trim();

    // Assert that the final value is at least minLength
    expect(finalValue.length).toBeGreaterThanOrEqual(minLength);

    // Optional: if site truncates, check that the typed value starts with your input
    expect(text.startsWith(finalValue)).toBe(true);

    await this.nextStepButton('acc_button_9').click();
}

async selectGraphic(category = 'COVID19') {

const changeGraphicFrame = await this.getIframeFrame();
const changeBtn = changeGraphicFrame.locator("//input[@id='pictoChangeButton_Picto_widget_Front_1']");
await changeBtn.waitFor({ state: 'visible', timeout: 15000 });
await changeBtn.scrollIntoViewIfNeeded();
await changeBtn.click({ force: true });
console.log(`[${this.site}] Change Graphic button clicked`);

const selectcat = await this.getIframeFrame();
const dropdown = selectcat.locator("#pictoCategoryDropdown");
await dropdown.waitFor({ state: 'visible', timeout: 15000 });
const categoryValue = "COVID19"; 
await dropdown.selectOption({ value: categoryValue }); 
console.log(`[${this.site}] Category selected: ${categoryValue}`);
  
await this.graphic31Button.waitFor({ state: 'visible', timeout: 15000 });
await this.graphic31Button.click();
console.log(`[${this.site}] First graphic clicked`);

await this.saveGraphicButton.waitFor({state: 'visible',timeout:15000})
await this.saveGraphicButton.click();
console.log(`[${this.site}] clicked on save graphic `);
}

async setQuantityAndAddToCart(quantity: string) {
        await this.quantityInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.quantityInput.fill(quantity);

        await this.quantityInput.dispatchEvent('change'); 
        await this.quantityInput.press('Escape'); 
        

        const isTooltipVisible = await this.tooltipNoButton.isVisible({ timeout: 5000 });

        if (isTooltipVisible) {
            console.log("Tooltip visible. Dismissing with 'No' button click.");
            await this.tooltipNoButton.click();
        } else {
            console.log("Tooltip not visible. Proceeding to Add to Cart.");
        }
        await this.preloaderSpinner.waitFor({ state: 'hidden', timeout: 30000 });
        console.log("Action spinner is hidden.");
        
        await expect(this.addToCartButton).toBeEnabled({ timeout: 10000 });
        await this.preloaderSpinner.waitFor({ state: 'hidden', timeout: 30000 });
        console.log("Final spinner check complete. Attempting click.");
        await this.addToCartButton.scrollIntoViewIfNeeded();
        await this.addToCartButton.waitFor({ state: 'visible', timeout: 10000 });
        await expect(this.addToCartButton).toBeEnabled({ timeout: 15000 });
        await this.addToCartButton.click();
        console.log("Add to Cart button clicked.");
    }

    async verifyAddToCartDisabledForZeroQuantity() {
    await this.quantityInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.quantityInput.fill('0');
    await this.quantityInput.dispatchEvent('change');
    await this.page.waitForTimeout(500);

    // Expect Add to Cart to be disabled
    await expect(this.addToCartButton).toBeDisabled();
    console.log("✅ Verified: Add to Cart button is disabled when quantity is 0.");
}

    async scrollUntilVisible(frame: Frame, locator: Locator, maxScrolls = 15) {
    for (let i = 0; i < maxScrolls; i++) {
        if (await locator.isVisible()) return;

        // Scroll iframe document, not the top-level window
        await frame.evaluate(() => {
            document.scrollingElement?.scrollBy(0, 400);
        });

        await frame.waitForTimeout(250);
    }

    throw new Error(`❌ Element not visible after scrolling: ${locator}`);
}



}
