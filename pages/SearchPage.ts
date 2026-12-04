import { Locator, Page } from '@playwright/test';

export class SearchPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: /Search - / });
    }

    /** Reports whether the search results page is displayed. */
    async isSearchResultsPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /** Reports whether a product name appears in the results. */
    async hasProduct(productName: string): Promise<boolean> {
        return await this.page.getByRole('heading', { level: 4 })
            .getByText(productName, { exact: true }).isVisible();
    }

    /** Opens a product details page from search results. */
    async openProduct(productName: string): Promise<void> {
        await this.page.getByRole('heading', { level: 4 })
            .getByText(productName, { exact: true }).click();
    }
}
