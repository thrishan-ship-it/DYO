import { Locator, Page, expect } from '@playwright/test';

export class ShoppingCartPage {
    readonly page: Page;
    readonly productLinkLocator: Locator;
    
    constructor(page: Page) {
        this.page = page;
        // The last successful locator fix: a.BR-Link--Standalone
        this.productLinkLocator = page.locator('a.BR-Link--Standalone').first();
    }
}
