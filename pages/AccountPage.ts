import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly logoutLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'My Account' });
        this.logoutLink = page.locator('#column-right a[href*="route=account/logout"]').first();
    }

    /** Reports whether the My Account dashboard is displayed. */
    async isMyAccountPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /** Opens the account logout option. */
    async openLogout(): Promise<void> {
        await this.logoutLink.click();
    }
}
