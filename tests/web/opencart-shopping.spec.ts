import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';
import { RandomDataUtil } from '../../utils/dataGenerator';

/**
 * Test Case: OpenCart product search and shopping flows
 *
 * Tags: @master @sanity @regression @end-to-end @web
 *
 * Steps:
 * 1) Search for a product
 * 2) Add a product to the cart
 * 3) Complete registration and shopping journey
 */

test('Product search flow @master @sanity @regression @web', async ({ homePage, searchPage }) => {
    const { productName } = Helper.getProductDetails();

    await test.step('1) Search for the known product', async () => {
        await homePage.searchProduct(productName);
    });

    await test.step('2) Verify search results', async () => {
        expect(await searchPage.isSearchResultsPageDisplayed()).toBeTruthy();
        expect(await searchPage.hasProduct(productName)).toBeTruthy();
    });

    console.log('Product search flow completed successfully.');
});

test('Add product to cart flow @master @sanity @regression @web', async ({ homePage, searchPage, productPage, cartPage }) => {
    const { productName, productQuantity } = Helper.getProductDetails();

    await test.step('1) Search for and open the product', async () => {
        await homePage.searchProduct(productName);
        expect(await searchPage.hasProduct(productName)).toBeTruthy();
        await searchPage.openProduct(productName);
        expect(await productPage.isProductDetailsDisplayed(productName)).toBeTruthy();
    });

    await test.step('2) Set quantity and add to cart', async () => {
        await productPage.setQuantityAndAdd(productQuantity);
        expect(await productPage.isAddedToCartConfirmationVisible()).toBeTruthy();
    });

    await test.step('3) Verify the product and quantity in cart', async () => {
        await homePage.openShoppingCart();
        expect(await cartPage.isCartPageDisplayed()).toBeTruthy();
        expect(await cartPage.hasProduct(productName)).toBeTruthy();
        expect(await cartPage.getProductQuantity(productName)).toBe(productQuantity);
    });

    console.log('Add product to cart flow completed successfully.');
});

test('End-to-end shopping flow @master @sanity @regression @end-to-end @web', async ({
    homePage,
    registerPage,
    loginPage,
    accountPage,
    logoutPage,
    searchPage,
    productPage,
    cartPage,
}) => {
    const timestamp = Date.now();
    const registration = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: `e2e_${timestamp}_${RandomDataUtil.getNumber()}@example.com`,
        telephone: '9876543210',
        password: `Test!${timestamp}`,
    };
    const { productName, productQuantity, totalPrice } = Helper.getProductDetails();

    await test.step('1) Register a new customer', async () => {
        await homePage.openRegister();
        await registerPage.register(registration);
        expect(await registerPage.isRegistrationSuccessDisplayed()).toBeTruthy();
    });

    await test.step('2) Log out after registration', async () => {
        await homePage.openMyAccountMenu();
        await accountPage.openLogout();
        expect(await logoutPage.isLogoutPageDisplayed()).toBeTruthy();
        await logoutPage.continueToHome();
    });

    await test.step('3) Log in with newly created credentials', async () => {
        await homePage.openLogin();
        await loginPage.login(registration.email, registration.password);
        expect(await accountPage.isMyAccountPageDisplayed()).toBeTruthy();
    });

    await test.step('4) Search for and open the product', async () => {
        await homePage.searchProduct(productName);
        expect(await searchPage.hasProduct(productName)).toBeTruthy();
        await searchPage.openProduct(productName);
        expect(await productPage.isProductDetailsDisplayed(productName)).toBeTruthy();
    });

    await test.step('5) Add product and verify cart', async () => {
        await productPage.setQuantityAndAdd(productQuantity);
        expect(await productPage.isAddedToCartConfirmationVisible()).toBeTruthy();
        await homePage.openShoppingCart();
        expect(await cartPage.isCartPageDisplayed()).toBeTruthy();
        expect(await cartPage.hasProduct(productName)).toBeTruthy();
        expect(await cartPage.getProductQuantity(productName)).toBe(productQuantity);
        expect(await cartPage.getProductPrice(productName)).toContain('$602.00');
        expect(await cartPage.getCartTotal()).toContain(totalPrice);
    });

    console.log('End-to-end shopping flow completed successfully.');
});
