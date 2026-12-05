import { Locator, Page } from '@playwright/test';

export class AdminCustomersPage {
    private readonly customersMenuLink: Locator;
    private readonly customersListLink: Locator;
    private readonly emailFilterInput: Locator;
    private readonly filterButton: Locator;
    private readonly customerRows: Locator;

    constructor(private readonly page: Page) {
        this.customersMenuLink = page.getByRole('link', { name: /Customers/ }).first();
        this.customersListLink = page
            .getByRole('navigation')
            .locator('a[href*="route=customer/customer"]')
            .first();
        this.emailFilterInput = page.locator('#input-email');
        this.filterButton = page.locator('#button-filter');
        this.customerRows = page.locator('#form-customer tbody tr');
    }

    async openCustomers(): Promise<void> {
        const securityModalClose = this.page.locator('#modal-security button.close');
        if (await securityModalClose.isVisible()) {
            await securityModalClose.click();
            await this.page.locator('#modal-security').waitFor({ state: 'hidden' });
        }
        if (await this.page.locator('#modal-security').isVisible()) {
            await this.page.keyboard.press('Escape');
        }
        const customerUrl = new URL(this.page.url());
        customerUrl.searchParams.set('route', 'customer/customer');
        await this.page.goto(customerUrl.toString());
    }

    async searchByEmail(email: string): Promise<void> {
        await this.emailFilterInput.fill(email);
        await this.filterButton.click();
    }

    customerRow(email: string): Locator {
        return this.customerRows.filter({ hasText: email });
    }
}
