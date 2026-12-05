import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly successAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.quantityInput = page.locator('#input-quantity');
        this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
        this.successAlert = page.locator('.alert-success');
    }

    /** Reports whether product details are displayed. */
    async isProductDetailsDisplayed(productName: string): Promise<boolean> {
        return await this.page.locator('#content h1').filter({ hasText: new RegExp(`^${productName}$`) }).isVisible();
    }

    /** Sets the quantity and adds the product to the cart. */
    async setQuantityAndAdd(quantity: string): Promise<void> {
        await this.quantityInput.fill(quantity);
        await this.addToCartButton.click();
    }

    /** Reports whether a product-added confirmation is visible. */
    async isAddedToCartConfirmationVisible(): Promise<boolean> {
        await this.successAlert.waitFor({ state: 'visible' });
        return await this.successAlert.isVisible();
    }

    /** Returns the product price text. */
    async getProductPrice(): Promise<string> {
        return await this.page.locator('#content h2').first().textContent().then((text) => text?.trim() ?? '');
    }
}
