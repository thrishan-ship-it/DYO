// pages/BaseProduct.ts
import { Page, Locator , expect } from '@playwright/test';
import { BaseMobile } from './BaseMobile';

export abstract class BaseProduct extends BaseMobile {
    readonly nextStepDesign: Locator;
    readonly nextStepSize: Locator;
    readonly nextStepMaterial: Locator;
    readonly nextStepColor: Locator;
    readonly nextStepMounting: Locator;
    readonly alertContainer: Locator;
    readonly alertMessage: Locator;
    readonly alertOkButton: Locator;
    readonly nextStepVersion: Locator;


    constructor(page: Page) {
        super(page, 'body');
        // Standard IDs from the UK Angular app
        this.nextStepDesign = this.page.locator('#acc_button_0');
        this.nextStepSize = this.page.locator('#acc_button_1');
        this.nextStepMaterial = this.page.locator('#acc_button_2');
        this.nextStepColor = this.page.locator('#acc_button_3');
        this.nextStepMounting = this.page.locator('#acc_button_5');
        this.alertMessage = this.page.locator('#customAlertDataContent');
        this.alertOkButton = this.page.locator('#customAlertOKButton');
        this.alertContainer = this.page.locator('.custom-alert-content');
        this.nextStepVersion = this.page.locator("acc_button_4");

    }

   

// pages/BaseProduct.ts

async handleCookies() {
    console.log('Checking for cookie consent popup...');
    
    // Target the specific "Accept all" button seen in your screenshot
    const acceptAllBtn = this.page.getByRole('button', { name: 'Accept all' });

    try {
        // Wait for the banner to appear. Using a shorter timeout so it doesn't 
        // slow down the test if the cookie is already set.
        if (await acceptAllBtn.isVisible({ timeout: 5000 })) {
            await acceptAllBtn.click();
            console.log('✅ Cookie consent "Accept all" clicked successfully.');
        }
    } catch (e) {
        console.log('⚠️ Cookie banner did not appear or was already dismissed.');
    }
}

async launchWizard() {
    await this.handleCookies(); // Dismiss on page load

    const customizeBtn = this.page.locator('a.customize-link').first();
    await customizeBtn.scrollIntoViewIfNeeded();
    await customizeBtn.click();
    
    // Check again in case clicking "Customise it" triggers a fresh popup
    await this.handleCookies(); 

    const dyoContainer = this.page.locator('#dyoAppContainer');
    await dyoContainer.waitFor({ state: 'visible', timeout: 30000 });
}


    
async clickNext(button: Locator) {
    // 1. Scroll and wait for the element to actually be visible to a user
    // This overcomes the 'ng-hide' blockage
    await button.scrollIntoViewIfNeeded();
    await expect(button).toBeVisible({ timeout: 10000 });

    // 2. Perform the click
    await button.click();

    // 3. Optional: add a small wait to allow the next accordion to slide open
    await this.page.waitForTimeout(500); 
}

    async handleValidationPopup(expectedText?: string) {
        console.log('Checking for validation popup...');
        
        // 1. Ensure the alert is visible
        await this.alertContainer.waitFor({ state: 'visible', timeout: 5000 });
        
        // 2. Verify text if provided
        if (expectedText) {
            await expect(this.alertMessage).toContainText(expectedText);
        }
        
        // 3. Close the alert to unblock the UI
        await this.alertOkButton.click();
        
        // 4. Verify it is hidden before proceeding
        await expect(this.alertContainer).toBeHidden();
        console.log('Validation popup handled and closed.');
    }



}