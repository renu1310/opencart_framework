import { Locator, Page } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly cartTable: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Shopping Cart' });
        this.cartTable = page.locator('.table-responsive table');
    }

    /** Reports whether the shopping cart page is displayed. */
    async isCartPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /** Reports whether the product is present in the cart. */
    async hasProduct(productName: string): Promise<boolean> {
        return await this.cartTable.getByText(productName, { exact: true }).isVisible();
    }

    /** Returns the selected quantity for a product. */
    async getProductQuantity(productName: string): Promise<string> {
        const row = this.cartTable.locator('tr').filter({ hasText: productName });
        await row.waitFor({ state: 'visible' });
        return await row.locator('input[name*="quantity"]').first().inputValue();
    }

    /** Returns the product unit price shown in the cart. */
    async getProductPrice(productName: string): Promise<string> {
        const row = this.cartTable.locator('tr').filter({ hasText: productName });
        const priceCells = row.locator('td');
        return await priceCells.nth(4).textContent().then((text) => text?.trim() ?? '');
    }

    /** Returns the cart total text. */
    async getCartTotal(): Promise<string> {
        const totalRow = this.page.locator('.table.table-bordered').last().locator('tr').filter({ hasText: 'Total' });
        return await totalRow.locator('td').last().textContent().then((text) => text?.trim() ?? '');
    }
}
