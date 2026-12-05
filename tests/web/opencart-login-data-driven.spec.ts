import path from 'path';
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

interface LoginDataRow {
    testName: string;
    TestName?: string;
    email: string;
    password: string;
    expected: 'success' | 'failure';
}

/**
 * Test Case: Data-driven OpenCart login validation
 *
 * Tags: @master @datadriven @regression @web
 */
const loginDataPath = path.resolve(process.cwd(), 'test-data/opencart_logindata.json');
const loginRows = DataProvider.readJson(loginDataPath) as LoginDataRow[];

for (const [index, row] of loginRows.entries()) {
    const scenarioName = row.testName || row.TestName || 'Login';

    test(`${scenarioName} row ${index + 1} - ${row.expected} @master @datadriven @regression @web`, async ({ homePage, loginPage, accountPage }) => {
        await test.step('1) Navigate to the login page', async () => {
            await homePage.openLogin();
            expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
        });

        await test.step('2) Submit the external data row', async () => {
            await loginPage.login(row.email, row.password);
        });

        await test.step('3) Validate the expected login result', async () => {
            if (row.expected === 'success') {
                expect(await accountPage.isMyAccountPageDisplayed()).toBeTruthy();
            } else {
                const warning = await loginPage.getWarningText();
                expect(
                    /No match for E-Mail Address and\/or Password|exceeded allowed number of login attempts/i.test(warning),
                    `Unexpected login warning: ${warning}`,
                ).toBeTruthy();
                expect(await loginPage.isLoginPageActive()).toBeTruthy();
            }
        });
    });
}
