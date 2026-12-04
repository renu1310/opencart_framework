import { Locator, Page } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly warning: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Returning Customer' });
        this.emailInput = page.getByRole('textbox', { name: 'E-Mail Address' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: 'Login' });
        this.warning = page.locator('.alert-danger');
    }

    /** Reports whether the login page is displayed. */
    async isLoginPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /** Submits customer credentials. */
    async login(email: string, password: string): Promise<void> {
        await this.emailInput.fill(email.trim());
        await this.passwordInput.fill(password.trim());
        await this.loginButton.click();
    }

    /** Returns the visible login warning text. */
    async getWarningText(): Promise<string> {
        return await this.warning.textContent().then((text) => text?.trim() ?? '');
    }

    /** Reports whether the page is still on account login. */
    async isLoginPageActive(): Promise<boolean> {
        return this.page.url().includes('route=account/login');
    }
}
