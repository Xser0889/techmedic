process.env.JWT_SECRET = 'secreto_de_prueba';
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const db = require('../src/config/db');
const app = require('../server');

const token = (rol) => jwt.sign({ id: 1, usuario: 'prueba', rol }, process.env.JWT_SECRET);

beforeEach(() => db.query.mockReset());

test('GET reparaciones sin token -> 401', async () => {
    const r = await request(app).get('/api/reparaciones');
    expect(r.status).toBe(401);
});

test('GET reparaciones con token -> 200', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ total: '0' }] }).mockResolvedValueOnce({ rows: [] });
    const r = await request(app).get('/api/reparaciones').set('Authorization', `Bearer ${token('usuario')}`);
    expect(r.status).toBe(200);
    expect(r.body.paginas).toBe(1);
});

test('POST con nombre vacío -> 400', async () => {
    const r = await request(app).post('/api/reparaciones')
        .set('Authorization', `Bearer ${token('usuario')}`).send({ nombre: '' });
    expect(r.status).toBe(400);
});

test('DELETE como usuario -> 403', async () => {
    const r = await request(app).delete('/api/reparaciones/1').set('Authorization', `Bearer ${token('usuario')}`);
    expect(r.status).toBe(403);
});

test('DELETE como admin -> 200', async () => {
    db.query.mockResolvedValueOnce({ rowCount: 1 });
    const r = await request(app).delete('/api/reparaciones/1').set('Authorization', `Bearer ${token('admin')}`);
    expect(r.status).toBe(200);
});

test('login con credenciales incorrectas -> 401', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });
    const r = await request(app).post('/api/auth/login').send({ usuario: 'x', password: '123456' });
    expect(r.status).toBe(401);
});

test('API externa caída -> 502', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('sin conexión'));
    const r = await request(app).get('/api/reparaciones/tipo-cambio').set('Authorization', `Bearer ${token('usuario')}`);
    expect(r.status).toBe(502);
});