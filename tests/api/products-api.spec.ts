import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from './endpoints/routes';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

interface Product {
    id: number;
    title: string;
    price: number;
    category: string;
    image: string;
}

function assertProductContract(product: Product, message: string): void {
    expect(product.id, `${message}: id`).toBeGreaterThan(0);
    expect(typeof product.title, `${message}: title`).toBe('string');
    expect(product.title.length, `${message}: title should not be empty`).toBeGreaterThan(0);
    expect(typeof product.price, `${message}: price`).toBe('number');
    expect(typeof product.category, `${message}: category`).toBe('string');
    expect(typeof product.image, `${message}: image`).toBe('string');
}

test.describe('Products API Tests', () => {
    test('Get all products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'Response should be an array').toBeTruthy();
        expect(products.length, 'Product array should not be empty').toBeGreaterThan(0);
        assertProductContract(products[0], 'First product');
    });

    test('Get product by ID @master @sanity @api', async ({ request }) => {
        const productId = Number(process.env.PRODUCT_ID || 1);
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const product = await response.json();
        expect(product.id, 'Returned product ID should match').toBe(productId);
        assertProductContract(product, 'Returned product');
    });

    test('Get products with limit @master @regression @api', async ({ request }) => {
        const limit = Number(process.env.LIMIT || 3);
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length, 'Returned product count should match limit').toBe(limit);
    });

    test('Sort products ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        const ids = products.map((product: Product) => product.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('Sort products descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        const ids = products.map((product: Product) => product.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('Get all product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
        expect(response.status()).toBe(200);

        const categories = await response.json();
        expect(Array.isArray(categories)).toBeTruthy();
        expect(categories.length, 'Category list should not be empty').toBeGreaterThan(0);
    });

    test('Get products by category @master @sanity @api', async ({ request }) => {
        const category = 'electronics';
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category);
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length, 'Category should contain products').toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category, 'Product category should match').toBe(category);
        }
    });

    test('Create product @master @sanity @api', async ({ request }) => {
        const payload = {
            title: 'Playwright Test Product',
            price: 25.5,
            description: 'Deterministic product created by Playwright',
            image: 'https://example.com/product.jpg',
            category: 'electronics',
        };
        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });
        expect(response.status()).toBe(201);

        const product = await response.json();
        expect(product.id, 'Created product should have an ID').toBeTruthy();
        expect(product.title).toBe(payload.title);
        expect(product.price).toBe(payload.price);
        expect(product.category).toBe(payload.category);
    });

    test('Update product @master @regression @api', async ({ request }) => {
        const productId = Number(process.env.PRODUCT_ID || 1);
        const payload = {
            title: 'Updated Playwright Product',
            price: 30.75,
            description: 'Updated deterministic product',
            image: 'https://example.com/updated-product.jpg',
            category: 'electronics',
        };
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);

        const product = await response.json();
        expect(product.id).toBe(productId);
        expect(product.title).toBe(payload.title);
        expect(product.price).toBe(payload.price);
        expect(product.description).toBe(payload.description);
    });

    test('Delete product @master @regression @api', async ({ request }) => {
        const productId = Number(process.env.PRODUCT_ID || 1);
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body, 'Delete should return a response body').toBeTruthy();
    });
});
