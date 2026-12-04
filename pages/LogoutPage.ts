import { Locator, Page } from '@playwright/test';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Account Logout' });
        this.continueButton = page.getByRole('link', { name: 'Continue' });
    }

    /** Reports whether the logout confirmation page is displayed. */
    async isLogoutPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /** Continues to the homepage after logout. */
    async continueToHome(): Promise<void> {
        await this.continueButton.click();
    }
}
