import path from 'path';
import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { DataProvider } from '../../utils/DataReader';
import { Routes } from './endpoints/routes';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const ajv = new Ajv({ allErrors: true });

test.describe('JSON Schema Validation API Tests', () => {
    test('Product response matches product schema @master @sanity @schema @api', async ({ request }) => {
        const productId = Number(process.env.PRODUCT_ID || 1);
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const schema = DataProvider.readJson(path.resolve('tests/api/schemas/product_api_schema.json'));
        const validate = ajv.compile(schema);
        const body = await response.json();
        const valid = validate(body);
        expect(valid, `Product schema validation failed: ${JSON.stringify(validate.errors)}`).toBeTruthy();
    });

    test('User response matches user schema @master @sanity @schema @api', async ({ request }) => {
        const userId = Number(process.env.USER_ID || 1);
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(userId));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const schema = DataProvider.readJson(path.resolve('tests/api/schemas/user_api_schema.json'));
        const validate = ajv.compile(schema);
        const body = await response.json();
        const valid = validate(body);
        expect(valid, `User schema validation failed: ${JSON.stringify(validate.errors)}`).toBeTruthy();
    });

    test('Cart response matches cart schema @master @sanity @schema @api', async ({ request }) => {
        const cartId = Number(process.env.CART_ID || 1);
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(cartId));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const schema = DataProvider.readJson(path.resolve('tests/api/schemas/cart_api_schema.json'));
        const validate = ajv.compile(schema);
        const body = await response.json();
        const valid = validate(body);
        expect(valid, `Cart schema validation failed: ${JSON.stringify(validate.errors)}`).toBeTruthy();
    });
});
