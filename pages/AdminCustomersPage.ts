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
        await this.customersMenuLink.click();
        await this.customersListLink.click();
        await this.page.waitForURL(/route=customer\/customer/);
    }

    async searchByEmail(email: string): Promise<void> {
        await this.emailFilterInput.fill(email);
        await this.filterButton.click();
    }

    customerRow(email: string): Locator {
        return this.customerRows.filter({ hasText: email });
    }
}
