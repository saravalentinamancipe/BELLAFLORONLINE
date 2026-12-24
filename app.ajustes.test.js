// Pruebas de los ajustes del 24 de diciembre de 2026 (defectos encontrados al verificar).
const request = require('supertest');
const app = require('./app');

// Crea un usuario nuevo y devuelve su token de sesión
async function obtenerToken() {
    const correo = 'ajustes' + Date.now() + '@ejemplo.com';
    await request(app).post('/api/registro').send({ nombre: 'Prueba', correo, contrasena: 'abc12345' });
    const login = await request(app).post('/api/login').send({ correo, contrasena: 'abc12345' });
    return login.body.token;
}

describe('Crear productos exige sesión y datos válidos', () => {
    test('Sin sesión devuelve 401', async () => {
        const res = await request(app).post('/api/productos').send({ nombre: 'Prueba', precio: 1000 });
        expect(res.status).toBe(401);
    });
    test('Con sesión y datos válidos devuelve 201', async () => {
        const token = await obtenerToken();
        const res = await request(app).post('/api/productos').set('Authorization', 'Bearer ' + token)
            .send({ nombre: 'Ramo de prueba', precio: 85000, categoria: 'ramos' });
        expect(res.status).toBe(201);
    });
    test('Precio negativo devuelve 400', async () => {
        const token = await obtenerToken();
        const res = await request(app).post('/api/productos').set('Authorization', 'Bearer ' + token)
            .send({ nombre: 'Precio negativo', precio: -5000 });
        expect(res.status).toBe(400);
    });
    test('Precio cero devuelve 400', async () => {
        const token = await obtenerToken();
        const res = await request(app).post('/api/productos').set('Authorization', 'Bearer ' + token)
            .send({ nombre: 'Precio cero', precio: 0 });
        expect(res.status).toBe(400);
    });
    test('Categoría que no existe devuelve 400', async () => {
        const token = await obtenerToken();
        const res = await request(app).post('/api/productos').set('Authorization', 'Bearer ' + token)
            .send({ nombre: 'Categoría falsa', precio: 10000, categoria: 'inexistente' });
        expect(res.status).toBe(400);
    });
});

describe('Registro e inicio de sesión validan el tipo de datos', () => {
    test('Registro con nombre numérico devuelve 400', async () => {
        const res = await request(app).post('/api/registro')
            .send({ nombre: 12345, correo: 'nombrenum@ejemplo.com', contrasena: 'abc12345' });
        expect(res.status).toBe(400);
    });
    test('Registro con contraseña numérica devuelve 400', async () => {
        const res = await request(app).post('/api/registro')
            .send({ nombre: 'Ana', correo: 'clavenum@ejemplo.com', contrasena: 1234567 });
        expect(res.status).toBe(400);
    });
    test('Login con contraseña numérica devuelve 400', async () => {
        const res = await request(app).post('/api/login')
            .send({ correo: 'ana@ejemplo.com', contrasena: 1234567 });
        expect(res.status).toBe(400);
    });
});

describe('El pedido valida que la fecha de entrega exista', () => {
    async function pedirConFecha(fecha) {
        const token = await obtenerToken();
        const producto = (await request(app).get('/api/productos?buscar=baileys')).body[0];
        return request(app).post('/api/pedidos').set('Authorization', 'Bearer ' + token).send({
            nombre: 'Ana', telefono: '3000000000', direccion: 'Calle 1', fechaEntrega: fecha,
            items: [{ nombre: producto.nombre, cantidad: 1 }]
        });
    }
    test('Fecha 2030-99-99 devuelve 400', async () => {
        expect((await pedirConFecha('2030-99-99')).status).toBe(400);
    });
    test('Fecha 2027-02-31 devuelve 400', async () => {
        expect((await pedirConFecha('2027-02-31')).status).toBe(400);
    });
    test('Una fecha real y futura devuelve 201', async () => {
        expect((await pedirConFecha('2099-12-31')).status).toBe(201);
    });
});
