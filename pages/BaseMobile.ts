import { Page, Locator, FrameLocator, expect } from '@playwright/test';

export abstract class BaseMobile {
    readonly page: Page;
    /**
     * The wrapper frame used by all child classes.
     */
    protected readonly wizardFrame: FrameLocator;

    constructor(page: Page, iframeSelector: string) {
        this.page = page;
        // Automatically set up the frame locator based on the selector passed in
        this.wizardFrame = page.frameLocator(iframeSelector);
    }

    async goto(url: string) {
        await this.page.goto(url);
        // Wait for page to be fully loaded
        await this.page.waitForLoadState('domcontentloaded');
    }

    /**
     * Shared logic to click "Customize it" and wait for the Iframe to load.
     */
    async launchWizard() {
        // We look for the "Customize it" button
        const customizeBtn = this.page.getByText('Customize it').first();
        
        // If button is visible within 15 seconds, click it
        if (await customizeBtn.isVisible({ timeout: 15000 })) {
            await customizeBtn.click();
            console.log('Clicked "Customize it". Waiting for wizard iframe...');
        }

        // Wait for the iframe to actually appear. 
        // This is the most important step to prevent "Element not found" errors.
        await this.wizardFrame.owner().waitFor({ state: 'visible', timeout: 30000 });
    }

    /**
     * Helper to clean up price text (e.g. changes "$6.49" to number 6.49)
     */
    async getPriceValue(locator: Locator): Promise<number> {
        const text = await locator.innerText();
        return parseFloat(text.replace(/[^0-9.]/g, ''));
    }
}