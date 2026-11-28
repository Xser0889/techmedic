const { validarReparacion, validarCredenciales } = require('../src/middleware/validar');

const crearRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

test('rechaza nombre vacío', () => {
    const res = crearRes(); const next = jest.fn();
    validarReparacion({ body: { nombre: '  ' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
});

test('rechaza costo negativo', () => {
    const res = crearRes(); const next = jest.fn();
    validarReparacion({ body: { nombre: 'iPad', costo_usd: -5 } }, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
});

test('acepta una reparación válida', () => {
    const res = crearRes(); const next = jest.fn();
    validarReparacion({ body: { nombre: 'iPad - batería', completa: false, costo_usd: 20 } }, res, next);
    expect(next).toHaveBeenCalled();
});

test('rechaza contraseña corta', () => {
    const res = crearRes(); const next = jest.fn();
    validarCredenciales({ body: { usuario: 'ana', password: '123' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
});