
const request = require('supertest');
const express = require('express');
const authRouter = require('./auth');
const User = require('../models/User');

// Mock the User model
jest.mock('../models/User');

const app = express();
app.use(express.json());
app.use('/auth', authRouter);

describe('Auth Routes', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /auth/register', () => {
        it('should register a new user', async () => {
            User.findOne.mockResolvedValue(null);
            User.prototype.save = jest.fn().mockResolvedValue({
                _id: '123',
                name: 'Test User',
                email: 'test@test.com',
                role: 'User'
            });

            const res = await request(app)
                .post('/auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@test.com',
                    password: 'password123',
                    role: 'User',
                    department: 'Test Dept'
                });

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('token');
        });

        it('should not register an existing user', async () => {
            User.findOne.mockResolvedValue({ email: 'test@test.com' });

            const res = await request(app)
                .post('/auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@test.com',
                    password: 'password123'
                });

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('message', 'User already exists');
        });
    });

    describe('POST /auth/login', () => {
        it('should login a user with correct credentials', async () => {
            const mockUser = {
                _id: '123',
                name: 'Test User',
                email: 'test@test.com',
                password: 'hashedpassword',
                role: 'User',
                save: jest.fn().mockResolvedValue(this)
            };
            User.findOne.mockResolvedValue(mockUser);
            const bcrypt = require('bcryptjs');
            bcrypt.compare = jest.fn().mockResolvedValue(true);

            const res = await request(app)
                .post('/auth/login')
                .send({ email: 'test@test.com', password: 'password123' });

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('token');
        });

        it('should not login with incorrect credentials', async () => {
            User.findOne.mockResolvedValue(null);

            const res = await request(app)
                .post('/auth/login')
                .send({ email: 'test@test.com', password: 'password123' });

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('message', 'Invalid credentials');
        });
    });
});
