import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';
import type { RegistrationData } from '../../pages/RegisterPage';
import { AdminLoginPage } from '../../pages/AdminLoginPage';
import { AdminCustomersPage } from '../../pages/AdminCustomersPage';
import type { RowDataPacket } from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

const adminUrl = new URL(
    'admin/index.php',
    process.env.WEB_APP_URL || 'http://localhost/opencart/upload/',
).toString();

test('Register customer and verify Admin and database records @master @end-to-end @db', async ({
    page,
    homePage,
    registerPage,
}) => {
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminUsername || !adminPassword) {
        throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured.');
    }

    const registration: RegistrationData = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: `opencart_${Date.now()}_${RandomDataUtil.getNumber()}@example.com`,
        telephone: RandomDataUtil.getPhoneNumber(),
        password: `Test!${Date.now()}`,
    };
    let registrationSubmitted = false;

    try {
        await test.step('Register a unique customer through the frontend', async () => {
            await homePage.openRegister();
            await expect(page.getByRole('heading', { name: 'Register Account' })).toBeVisible();

            await registerPage.register(registration);
            registrationSubmitted = true;
            await expect(
                page.getByRole('heading', { name: 'Your Account Has Been Created!' }),
            ).toBeVisible();
        });

        await test.step('Sign in and find the customer in the Admin Portal', async () => {
            await page.goto(adminUrl);
            const adminLoginPage = new AdminLoginPage(page);
            await adminLoginPage.login(adminUsername, adminPassword);

            await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
            const adminCustomersPage = new AdminCustomersPage(page);
            await adminCustomersPage.openCustomers();
            await adminCustomersPage.searchByEmail(registration.email);

            const customerRow = adminCustomersPage.customerRow(registration.email);
            await expect(customerRow).toHaveCount(1);
            await expect(customerRow).toContainText(`${registration.firstName} ${registration.lastName}`);
            await expect(customerRow).toContainText(registration.email);
            await expect(customerRow).toContainText('Enabled');
        });

        await test.step('Verify the customer record in MySQL', async () => {
            const [dateAddedColumns] = await executeQuery(
                "SHOW COLUMNS FROM oc_customer LIKE 'date_added'",
            );
            const hasDateAdded = (dateAddedColumns as RowDataPacket[]).length > 0;
            const selectedColumns = hasDateAdded
                ? 'firstname, lastname, email, status, date_added'
                : 'firstname, lastname, email, status';
            const [customerRows] = await executeQuery(
                `SELECT ${selectedColumns} FROM oc_customer WHERE email = ?`,
                [registration.email],
            );
            const customers = customerRows as RowDataPacket[];

            expect(customers, 'Expected exactly one matching database customer').toHaveLength(1);
            const customer = customers[0];
            expect(customer.firstname, 'Database first name should match registration').toBe(
                registration.firstName,
            );
            expect(customer.lastname, 'Database last name should match registration').toBe(
                registration.lastName,
            );
            expect(customer.email, 'Database email should match registration').toBe(registration.email);
            expect(customer.status, 'New customer should be enabled').toBe(1);

            if (hasDateAdded) {
                expect(customer.date_added, 'Customer date_added should be populated').toBeTruthy();
            }
        });
    } finally {
        if (registrationSubmitted) {
            await executeQuery('DELETE FROM oc_customer WHERE email = ?', [registration.email]);
        }
    }
});
