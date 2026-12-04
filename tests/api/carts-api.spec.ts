import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from './endpoints/routes';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

interface Cart {
    id: number;
    userId: number;
    date: string;
    products: Array<{ productId: number; quantity: number }>;
}

test.describe('Carts API Tests', () => {
    test('Get all carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
        expect(response.status()).toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length).toBeGreaterThan(0);
    });

    test('Get cart by ID @master @sanity @api', async ({ request }) => {
        const cartId = Number(process.env.CART_ID || 1);
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(cartId));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.id).toBe(cartId);
    });

    test('Get carts by date range @master @regression @api', async ({ request }) => {
        const startDate = process.env.START_DATE || '2019-12-10';
        const endDate = process.env.END_DATE || '2019-12-20';
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', startDate)
            .replace('{enddate}', endDate);
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        for (const cart of carts as Cart[]) {
            const cartDate = new Date(cart.date);
            expect(cartDate >= new Date(startDate), `Cart ${cart.id} date should be in range`).toBeTruthy();
            expect(cartDate <= new Date(endDate), `Cart ${cart.id} date should be in range`).toBeTruthy();
        }
    });

    test('Get user cart @master @sanity @api', async ({ request }) => {
        const userId = Number(process.env.USER_ID || 1);
        const route = Routes.GET_USER_CART.replace('{userId}', String(userId));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        for (const cart of carts as Cart[]) {
            expect(cart.userId).toBe(userId);
        }
    });

    test('Get carts with limit @master @regression @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length).toBe(limit);
    });

    test('Sort carts ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json();
        const ids = carts.map((cart: Cart) => cart.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('Sort carts descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json();
        const ids = carts.map((cart: Cart) => cart.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('Create cart @master @sanity @api', async ({ request }) => {
        const payload = {
            userId: Number(process.env.USER_ID || 1),
            date: '2026-12-02',
            products: [{ productId: Number(process.env.PRODUCT_ID || 1), quantity: 2 }],
        };
        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });
        expect(response.status()).toBe(201);
        const cart = await response.json();
        expect(cart.id).toBeTruthy();
        expect(cart.userId).toBe(payload.userId);
        expect(cart.products).toEqual(payload.products);
    });

    test('Update cart @master @regression @api', async ({ request }) => {
        const cartId = Number(process.env.CART_ID || 1);
        const payload = {
            userId: Number(process.env.USER_ID || 1),
            date: '2026-12-02',
            products: [{ productId: Number(process.env.PRODUCT_ID || 1), quantity: 5 }],
        };
        const route = Routes.UPDATE_CART.replace('{id}', String(cartId));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.id).toBe(cartId);
        expect(cart.products[0].quantity).toBe(5);
    });

    test('Delete cart @master @regression @api', async ({ request }) => {
        const cartId = Number(process.env.CART_ID || 1);
        const route = Routes.DELETE_CART.replace('{id}', String(cartId));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        expect(await response.json()).toBeTruthy();
    });
});
