import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';
import { RandomDataUtil } from '../../utils/dataGenerator';

/**
 * Test Case: OpenCart customer account flows
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Register a new customer
 * 2) Validate valid login
 * 3) Validate invalid login
 * 4) Validate logout
 */

test('User registration flow @master @sanity @regression @web', async ({ homePage, registerPage, accountPage }) => {
    const timestamp = Date.now();
    const registration = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: `opencart_${timestamp}_${RandomDataUtil.getNumber()}@example.com`,
        telephone: '9876543210',
        password: `Test!${timestamp}`,
    };

    await test.step('1) Navigate to the registration page', async () => {
        await homePage.openRegister();
        expect(await registerPage.isRegisterPageDisplayed()).toBeTruthy();
    });

    await test.step('2) Submit valid registration details', async () => {
        await registerPage.register(registration);
    });

    await test.step('3) Verify registration success', async () => {
        expect(await registerPage.isRegistrationSuccessDisplayed()).toBeTruthy();
        expect(await registerPage.getSuccessUrl()).toContain('route=account/success');
    });

    await test.step('4) Verify the authenticated account navigation', async () => {
        await homePage.openMyAccountMenu();
        expect(await accountPage.isMyAccountPageDisplayed()).toBeTruthy();
    });

    console.log('Registration flow completed successfully.');
});

test('Valid login flow @master @sanity @regression @web', async ({ homePage, loginPage, accountPage }) => {
    const { email, password } = Helper.getLoginDetails();

    await test.step('1) Navigate to the login page', async () => {
        await homePage.openLogin();
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
    });

    await test.step('2) Submit valid credentials', async () => {
        await loginPage.login(email, password);
    });

    await test.step('3) Verify the My Account dashboard', async () => {
        expect(await accountPage.isMyAccountPageDisplayed()).toBeTruthy();
    });

    console.log('Valid login flow completed successfully.');
});

test('Invalid login flow @master @sanity @regression @web', async ({ homePage, loginPage }) => {
    await test.step('1) Navigate to the login page', async () => {
        await homePage.openLogin();
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
    });

    await test.step('2) Submit invalid credentials', async () => {
        await loginPage.login('invalid@example.com', 'invalid-password');
    });

    await test.step('3) Verify failure warning and unauthenticated state', async () => {
        const warning = await loginPage.getWarningText();
        expect(
            /No match for E-Mail Address and\/or Password|exceeded allowed number of login attempts/i.test(warning),
            `Unexpected login warning: ${warning}`,
        ).toBeTruthy();
        expect(await loginPage.isLoginPageActive()).toBeTruthy();
    });

    console.log('Invalid login flow completed successfully.');
});

test('Logout flow @master @sanity @regression @web', async ({ homePage, loginPage, accountPage, logoutPage }) => {
    const { email, password } = Helper.getLoginDetails();

    await test.step('1) Log in with valid credentials', async () => {
        await homePage.openLogin();
        await loginPage.login(email, password);
        expect(await accountPage.isMyAccountPageDisplayed()).toBeTruthy();
    });

    await test.step('2) Open and submit logout', async () => {
        await accountPage.openLogout();
        expect(await logoutPage.isLogoutPageDisplayed()).toBeTruthy();
    });

    await test.step('3) Continue and verify homepage logout state', async () => {
        await logoutPage.continueToHome();
        await homePage.openMyAccountMenu();
        expect(await homePage.isAuthenticatedNavigationVisible()).toBeFalsy();
    });

    console.log('Logout flow completed successfully.');
});
