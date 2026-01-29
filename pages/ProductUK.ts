import { Page, Locator, expect } from '@playwright/test';
import { BaseProduct } from './BaseProduct';

// "export" is required so the test file can see this class
export class ProductUK extends BaseProduct {
    readonly sizeLabel: Locator;
    readonly materialDropdown: Locator;
    readonly colorContainer: (color: string) => Locator;
    readonly mountingLabel: Locator;
    readonly firstTextField: Locator;
    readonly secondTextField: Locator;
    readonly fontSizeSelect: Locator;
    readonly quantityInput: Locator;
    readonly addToBasketBtn: Locator;
    readonly totalPrice: Locator;
    


    constructor(page: Page) {
        super(page); // Passes the page object to BaseProduct and BaseMobile
        this.sizeLabel = this.page.locator('#config_labelControl_size');
        this.materialDropdown = this.page.locator('#config_DropDownControl_material');
        this.colorContainer = (color: string) => 
            this.page.locator(`#config_color_colorSelectionBox_${color}`);
        this.mountingLabel = this.page.locator('#config_labelControl_mounting');
        this.firstTextField = this.page.locator('#textPropertyBox_Text_widget_Front_1');
        this.secondTextField = this.page.locator('#textPropertyBox_Text_widget_Front_2');
       this.fontSizeSelect = this.page.locator('#fontSizeDropControl #textWidgetFontSizeControl');
        this.quantityInput = this.page.locator('#priceQuantityValue');
        this.addToBasketBtn = this.page.locator('#addToCartBtn');
        this.totalPrice = this.page.locator('#totalPriceValue');

    }

    async verifyQuantityErrorState() {
    // Fill with 0 and trigger validation by tabbing away
    await this.quantityInput.fill('0');
    await this.page.keyboard.press('Tab');

    // Assert the border turns red (Standard CSS for error states)
    // Hex #FF0000 corresponds to rgb(255, 0, 0)
    await expect(this.quantityInput).toHaveCSS('border-color', 'rgb(255, 0, 0)');
    console.log('Confirmed: Quantity field turned red for zero input.');
}

   async selectSize(sizeText: string) {
        console.log(`Interacting with size: ${sizeText}`);
        
        // Wait for the visible label to appear
        await this.sizeLabel.waitFor({ state: 'visible', timeout: 10000 });
        
        // Click the label directly to ensure Angular state updates
        await this.sizeLabel.click();
        
        // Verify the text is correct
        await expect(this.sizeLabel).toContainText(sizeText);
        console.log(`Size ${sizeText} confirmed.`);
    }

    async fillEditText(text: string) {
        const textInput = this.page.locator('#textPropertyBox_Text_widget_Front_1');
        await textInput.waitFor({ state: 'visible' });
        await textInput.fill(text);
        await this.page.keyboard.press('Tab');
    }

    async selectMaterial(materialLabel: string) {
        console.log(`Selecting material: ${materialLabel}`);
        
        // Ensure the dropdown is attached and visible before selecting
        await this.materialDropdown.waitFor({ state: 'visible', timeout: 10000 });
        
        // Select the option by its visible text
        await this.materialDropdown.selectOption({ label: materialLabel });
        
        console.log(`Successfully selected material: ${materialLabel}`);
    }

    async selectColor(colorName: string) {
        console.log(`Selecting color: ${colorName}`);
        const targetColor = this.colorContainer(colorName);
        
        await targetColor.waitFor({ state: 'visible', timeout: 15000 });
        await targetColor.click();
    }

    async selectMounting(expectedText: string) {
        await this.mountingLabel.waitFor({ state: 'visible' });
        await this.mountingLabel.click();
        await expect(this.mountingLabel).toContainText(expectedText);
    }

    async completeTextScenario(text1: string, fontSize: string, text2: string) {
    // 1. Fill First Field
    await this.firstTextField.fill('');
    await this.firstTextField.type(text1);

    // 2. Handle Font Size
    // Wait for the specific container to be visible
    await this.page.locator('#fontSizeDropControl').waitFor({ state: 'visible' });
    
    // Select by value (e.g., "10.5000")
    await this.fontSizeSelect.selectOption({ value: fontSize });
    
    // Force Angular change detection
    await this.fontSizeSelect.dispatchEvent('change');

    // 3. Fill Second Field
    await this.secondTextField.fill('');
    await this.secondTextField.type(text2);

    // Press Tab to blur and finalize all changes
    await this.page.keyboard.press('Tab');
}
 async finalizePurchase(text1: string, text2: string) {
        console.log('Finalizing purchase with default settings...');

        // 1. Clear and fill text fields
        await this.firstTextField.fill(text1);
        await this.secondTextField.fill(text2);

        // 2. Trigger validation
        // This ensures the "Add to Basket" button is interactive after customization
        await this.page.keyboard.press('Tab');

        // 3. Click Add to Basket
        await this.addToBasketBtn.waitFor({ state: 'visible' });
        await this.addToBasketBtn.click();
    }

}