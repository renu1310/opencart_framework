import { Locator, Page } from '@playwright/test';

export interface RegistrationData {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
}

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly telephoneInput: Locator;
    private readonly passwordInput: Locator;
    private readonly passwordConfirmInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Register Account' });
        this.firstNameInput = page.locator('#input-firstname');
        this.lastNameInput = page.locator('#input-lastname');
        this.emailInput = page.locator('#input-email');
        this.telephoneInput = page.locator('#input-telephone');
        this.passwordInput = page.locator('#input-password');
        this.passwordConfirmInput = page.locator('#input-confirm');
        this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
        this.continueButton = page.getByRole('button', { name: 'Continue' });
    }

    /** Reports whether the registration page is displayed. */
    async isRegisterPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /** Completes and submits the registration form. */
    async register(data: RegistrationData): Promise<void> {
        await this.firstNameInput.fill(data.firstName);
        await this.lastNameInput.fill(data.lastName);
        await this.emailInput.fill(data.email);
        await this.telephoneInput.fill(data.telephone);
        await this.passwordInput.fill(data.password);
        await this.passwordConfirmInput.fill(data.password);
        await this.privacyPolicyCheckbox.check();
        await this.continueButton.click();
    }

    /** Reports whether registration confirmation is displayed. */
    async isRegistrationSuccessDisplayed(): Promise<boolean> {
        return await this.page.getByRole('heading', { name: 'Your Account Has Been Created!' }).isVisible();
    }

    /** Returns the account page URL after registration. */
    async getSuccessUrl(): Promise<string> {
        await this.page.waitForURL(/route=account\/success/);
        return this.page.url();
    }
}
