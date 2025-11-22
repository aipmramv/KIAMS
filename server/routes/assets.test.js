
const request = require('supertest');
const express = require('express');
const assetsRouter = require('./assets');
const Asset = require('../models/Asset');
const { auth } = require('../middleware/authMiddleware');

// Mock the Asset model and the auth middleware
jest.mock('../models/Asset');
jest.mock('../middleware/authMiddleware', () => ({
    auth: (req, res, next) => {
        req.user = { id: '123' };
        next();
    }
}));

const app = express();
app.use(express.json());
app.use('/assets', assetsRouter);

describe('Asset Routes', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /assets', () => {
        it('should get all assets', async () => {
            const mockAssets = [{ _id: '1', description: 'Asset 1' }, { _id: '2', description: 'Asset 2' }];
            const mockSort = jest.fn().mockResolvedValue(mockAssets);
            Asset.find.mockReturnValue({
                populate: jest.fn().mockReturnThis(),
                sort: mockSort
            });

            const res = await request(app).get('/assets');

            expect(res.statusCode).toEqual(200);
            expect(res.body).toEqual(mockAssets);
        });

        it('should filter assets by search term', async () => {
            const mockAssets = [{ _id: '1', description: 'Search Term Asset' }];
            const mockSort = jest.fn().mockResolvedValue(mockAssets);
            Asset.find.mockReturnValue({
                populate: jest.fn().mockReturnThis(),
                sort: mockSort
            });

            const res = await request(app).get('/assets?search=Search%20Term');

            expect(res.statusCode).toEqual(200);
            expect(res.body).toEqual(mockAssets);
            expect(Asset.find).toHaveBeenCalledWith({
                '$or': [
                    { 'description': /Search Term/i },
                    { 'km_number': /Search Term/i },
                    { 'asset_number': /Search Term/i },
                    { 'serial_number': /Search Term/i }
                ]
            });
        });
    });

    describe('POST /assets', () => {
        it('should create a new asset', async () => {
            const newAsset = { description: 'New Asset' };
            Asset.prototype.save = jest.fn().mockResolvedValue(newAsset);

            const res = await request(app)
                .post('/assets')
                .send(newAsset);

            expect(res.statusCode).toEqual(201);
            expect(res.body).toEqual(newAsset);
        });
    });

    describe('PUT /assets/:id', () => {
        it('should update an asset', async () => {
            const updatedAsset = { _id: '1', description: 'Updated Asset' };
            Asset.findByIdAndUpdate.mockResolvedValue(updatedAsset);

            const res = await request(app)
                .put('/assets/1')
                .send({ description: 'Updated Asset' });

            expect(res.statusCode).toEqual(200);
            expect(res.body).toEqual(updatedAsset);
        });
    });
});
