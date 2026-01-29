import { Page, Locator, expect } from '@playwright/test';

export class LabelProductPage {
  readonly page: Page;

  // --- Header / Navigation ---
  readonly stepIndicator: Locator;
  readonly addToCartBtn: Locator;
  readonly totalPriceDisplay: Locator;
  readonly unitPriceDisplay: Locator;

  // --- Step 1: Select Options ---
  readonly sizeDropdown: Locator;
  readonly materialLabel: Locator;
  readonly colorSelect: Locator;
  readonly quantityInput: Locator;
  readonly quantityPlusBtn: Locator;
  
  // --- Step 2: Edit Text ---
  readonly customWordingInput: Locator;
  readonly propertyOfInput: Locator;
  readonly addTextBtn: Locator;
  readonly formattingToolbar: {
    bold: Locator;
    italic: Locator;
    underline: Locator;
  };
  
  // --- Step 3: Edit Numbering ---
  readonly barcodeFormatDropdown: Locator;
  readonly startingNumberInput: Locator;
  readonly prefixInput: Locator;
  readonly suffixInput: Locator;
  

  constructor(page: Page) {
    this.page = page;

    // --- Header / Navigation ---
    this.stepIndicator = page.locator('span[data-name="menuItemText"]', { hasText: 'Select options' });
    this.addToCartBtn = page.locator('div[data-name="htmlButton"]');
    this.totalPriceDisplay = page.locator('[data-name="priceValue"]');
    this.unitPriceDisplay = page.locator('[data-name="priceBreakValue"]');

    // --- Step 1: Select Options ---
    this.sizeDropdown = page.locator('[data-name="sizeContainer"] select');
    this.materialLabel = page
        .locator('.tools-line', { hasText: 'Material' })
        .locator('[data-name="label"]');
    this. colorSelect = page.getByText('Red on White');
    this.quantityInput = page.locator('input[aria-label="Quantity"]');
    this.quantityPlusBtn = page.locator('.textContainerCell buttonText');

    // --- Step 2: Edit Text ---
    // Using display value is reliable here as the inputs are pre-filled
    this.customWordingInput = page.locator('textarea[data-name="textAreaInput"]');
    this.propertyOfInput = page.locator('input[data-name="textInput"]');
    this.addTextBtn = page.getByText('Add Text');
    
    // Formatting Toolbar (assuming standard class names for such tools)
    this.formattingToolbar = {
      bold: page.locator('.textTools-fontStyle-bold'), 
      italic: page.locator('.textTools-fontStyle-italic'),
      underline: page.locator('.textTools-fontStyle-underline'),
    };

    // --- Step 3: Edit Numbering ---
    this.barcodeFormatDropdown = page.locator('[data-name="barcodeFormatContainer"] select');
    this.startingNumberInput = page.locator('div', { hasText: 'Starting Number' }).locator('input[data-name="textInput"]');
    this.prefixInput = page.locator('div', { hasText: 'Prefix' }).locator('input');
    this.suffixInput = page.locator('div', { hasText: 'Suffix' }).locator('input');
  }

  async goto() {
    await this.page.goto('https://www.seton.com/vinyl-bar-code-labels-cs4007.html');
  }

  // --- Navigation Helpers ---

  async proceedToEditText() {
    await this.page.getByText('2. Edit text').click();
    await expect(this.customWordingInput).toBeVisible();
  }

  async proceedToEditNumbering() {
    await this.page.getByText('3. Edit numbering').click();
    await expect(this.barcodeFormatDropdown).toBeVisible();
  }

  // --- Functional Helpers ---

  async enterQuantity(qty: string) {
    await this.quantityInput.fill(qty);
    await this.quantityInput.blur(); 
  }

  async setCustomWording(text: string) {
    await this.customWordingInput.fill(text);
  }

  async configureNumbering(prefix: string, startNum: string, suffix: string) {
    if (prefix) await this.prefixInput.fill(prefix);
    if (startNum) await this.startingNumberInput.fill(startNum);
    if (suffix) await this.suffixInput.fill(suffix);
  }

  /**
   * Helper to parse price string like "$294.79" into number 294.79
   */
  async getPriceValue(locator: Locator): Promise<number> {
    const text = await locator.innerText();
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }
}