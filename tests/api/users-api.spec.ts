import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from './endpoints/routes';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

interface User {
    id: number;
    email?: string;
    username?: string;
    name?: { firstname: string; lastname: string };
}

test.describe('Users API Tests', () => {
    test('Get all users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
        expect(response.status()).toBe(200);
        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBeGreaterThan(0);
    });

    test('Get user by ID @master @sanity @api', async ({ request }) => {
        const userId = Number(process.env.USER_ID || 1);
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(userId));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const user = await response.json();
        expect(user.id).toBe(userId);
    });

    test('Get users with limit @master @regression @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBe(limit);
    });

    test('Sort users ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const users = await response.json();
        const ids = users.map((user: User) => user.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('Sort users descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const users = await response.json();
        const ids = users.map((user: User) => user.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('Create user @master @sanity @api', async ({ request }) => {
        const payload = {
            email: 'playwright.user@example.com',
            username: 'playwright_user',
            password: 'TestPassword123!',
            name: { firstname: 'Playwright', lastname: 'User' },
            address: {
                city: 'Austin',
                street: 'Main Street',
                number: 100,
                zipcode: '78701',
                geolocation: { lat: '30.2672', long: '-97.7431' },
            },
            phone: '5125550100',
        };
        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
        expect(response.status()).toBe(201);
        const user = await response.json();
        expect(user.id).toBeTruthy();
        if (user.email !== undefined) {
            expect(user.email).toBe(payload.email);
        }
        if (user.username !== undefined) {
            expect(user.username).toBe(payload.username);
        }
    });

    test('Update user @master @regression @api', async ({ request }) => {
        const userId = Number(process.env.USER_ID || 1);
        const payload = {
            email: 'updated.playwright.user@example.com',
            username: 'updated_playwright_user',
            name: { firstname: 'Updated', lastname: 'User' },
        };
        const route = Routes.UPDATE_USER.replace('{id}', String(userId));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);
        const user = await response.json();
        expect(typeof user).toBe('object');
        if (user.id !== undefined) {
            expect(user.id).toBe(userId);
        }
        if (user.email !== undefined) {
            expect(user.email).toBe(payload.email);
        }
        if (user.username !== undefined) {
            expect(user.username).toBe(payload.username);
        }
    });

    test('Delete user @master @regression @api', async ({ request }) => {
        const userId = Number(process.env.USER_ID || 1);
        const route = Routes.DELETE_USER.replace('{id}', String(userId));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        expect(await response.json()).toBeTruthy();
    });
});
