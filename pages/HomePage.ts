import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly myAccountLink: Locator;
    private readonly registerLink: Locator;
    private readonly loginLink: Locator;
    private readonly logoutLink: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.myAccountLink = page.getByRole('link', { name: /My Account/i }).first();
        this.registerLink = page.getByRole('link', { name: 'Register', exact: true }).first();
        this.loginLink = page.getByRole('link', { name: 'Login', exact: true }).first();
        this.logoutLink = page.getByRole('link', { name: 'Logout', exact: true }).first();
        this.searchInput = page.getByRole('textbox', { name: 'Search' });
        this.searchButton = page.locator('#search button');
    }

    /** Opens the My Account menu. */
    async openMyAccountMenu(): Promise<void> {
        await this.myAccountLink.click();
    }

    /** Navigates to the registration page. */
    async openRegister(): Promise<void> {
        await this.openMyAccountMenu();
        await this.registerLink.click();
    }

    /** Navigates to the login page. */
    async openLogin(): Promise<void> {
        await this.openMyAccountMenu();
        await this.loginLink.click();
    }

    /** Searches for a product. */
    async searchProduct(productName: string): Promise<void> {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    /** Opens the shopping cart. */
    async openShoppingCart(): Promise<void> {
        await this.page.getByRole('link', { name: /Shopping Cart/i }).first().click();
    }

    /** Reports whether the authenticated account menu is visible. */
    async isAuthenticatedNavigationVisible(): Promise<boolean> {
        return await this.logoutLink.isVisible();
    }
}
