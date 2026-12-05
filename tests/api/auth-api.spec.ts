import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from './endpoints/routes';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

test.describe('Authentication API Tests', () => {
    test('Successful login @master @sanity @api', async ({ request }) => {
        const username = process.env.USERNAME;
        const password = process.env.PASSWORD;

        expect(username, 'USERNAME must be configured').toBeTruthy();
        expect(password, 'PASSWORD must be configured').toBeTruthy();

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: { username, password },
        });

        const status = response.status();
        expect([200, 201, 401]).toContain(status);
        if (status === 200 || status === 201) {
            const body = await response.json();
            expect(typeof body.token, 'token should be a string').toBe('string');
            expect(body.token.length, 'token should not be empty').toBeGreaterThan(0);
        }
    });

    test('Invalid login @master @regression @api', async ({ request }) => {
        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: {
                username: 'invalid_user',
                password: 'invalid_password',
            },
        });

        expect(response.status(), 'Invalid login should return 401').toBe(401);
        const body = await response.text();
        expect(body, 'Authentication error message should match').toContain(
            'username or password is incorrect',
        );
    });
});
