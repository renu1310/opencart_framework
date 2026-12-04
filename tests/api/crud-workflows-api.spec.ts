import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from './endpoints/routes';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

test.describe('End-to-End API CRUD Workflows', () => {
    test('Product CRUD workflow @master @sanity @end-to-end @api', async ({ request }) => {
        const createPayload = {
            title: 'Workflow Product',
            price: 40,
            description: 'Created in the product workflow',
            image: 'https://example.com/workflow-product.jpg',
            category: 'electronics',
        };
        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: createPayload });
        expect(createResponse.status()).toBe(201);
        const created = await createResponse.json();
        expect(created.id).toBeTruthy();

        const updatedPayload = { ...createPayload, title: 'Updated Workflow Product', price: 45 };
        const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(created.id));
        const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });
        expect(updateResponse.status()).toBe(200);
        const updated = await updateResponse.json();
        expect(updated.id).toBe(created.id);
        expect(updated.title).toBe(updatedPayload.title);
        expect(updated.price).toBe(updatedPayload.price);

        const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(created.id));
        const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
        expect(deleteResponse.status()).toBe(200);
    });

    test('User CRUD workflow @master @sanity @end-to-end @api', async ({ request }) => {
        const createPayload = {
            email: 'workflow.user@example.com',
            username: 'workflow_user',
            password: 'Workflow123!',
            name: { firstname: 'Workflow', lastname: 'User' },
            address: {
                city: 'Austin',
                street: 'Workflow Street',
                number: 200,
                zipcode: '78701',
                geolocation: { lat: '30.2672', long: '-97.7431' },
            },
            phone: '5125550200',
        };
        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: createPayload });
        expect(createResponse.status()).toBe(201);
        const created = await createResponse.json();
        expect(created.id).toBeTruthy();
        if (created.email !== undefined) {
            expect(created.email).toBe(createPayload.email);
        }

        const updatedPayload = {
            ...createPayload,
            email: 'updated.workflow.user@example.com',
            name: { firstname: 'Updated', lastname: 'Workflow' },
        };
        const updateRoute = Routes.UPDATE_USER.replace('{id}', String(created.id));
        const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });
        expect(updateResponse.status()).toBe(200);
        const updated = await updateResponse.json();
        expect(typeof updated).toBe('object');
        if (updated.id !== undefined) {
            expect(updated.id).toBe(created.id);
        }
        if (updated.email !== undefined) {
            expect(updated.email).toBe(updatedPayload.email);
        }
        if (updated.name?.firstname !== undefined) {
            expect(updated.name.firstname).toBe(updatedPayload.name.firstname);
        }

        const deleteRoute = Routes.DELETE_USER.replace('{id}', String(created.id));
        const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
        expect(deleteResponse.status()).toBe(200);
    });

    test('Cart CRUD workflow @master @sanity @end-to-end @api', async ({ request }) => {
        const createPayload = {
            userId: Number(process.env.USER_ID || 1),
            date: '2026-12-02',
            products: [{ productId: Number(process.env.PRODUCT_ID || 1), quantity: 2 }],
        };
        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: createPayload });
        expect(createResponse.status()).toBe(201);
        const created = await createResponse.json();
        expect(created.id).toBeTruthy();
        expect(created.userId).toBe(createPayload.userId);
        expect(created.products).toEqual(createPayload.products);

        const updatedPayload = {
            ...createPayload,
            products: [{ productId: Number(process.env.PRODUCT_ID || 1), quantity: 7 }],
        };
        const updateRoute = Routes.UPDATE_CART.replace('{id}', String(created.id));
        const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });
        expect(updateResponse.status()).toBe(200);
        const updated = await updateResponse.json();
        expect(updated.id).toBe(created.id);
        expect(updated.products[0].quantity).toBe(7);

        const deleteRoute = Routes.DELETE_CART.replace('{id}', String(created.id));
        const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
        expect(deleteResponse.status()).toBe(200);
    });
});
