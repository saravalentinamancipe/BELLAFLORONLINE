// Pruebas automáticas del proyecto Bella Flor (Jest + Supertest).
// Cubren: catálogo, usuarios, contacto y pedidos.

const request = require('supertest');
const app = require('./app');

// Devuelve una fecha AAAA-MM-DD sumando o restando días a hoy
function fecha(dias) {
    const f = new Date();
    f.setDate(f.getDate() + dias);
    const mes = String(f.getMonth() + 1).padStart(2, '0');
    const dia = String(f.getDate()).padStart(2, '0');
    return f.getFullYear() + '-' + mes + '-' + dia;
}

const usuarioPrueba = { nombre: 'Sara Prueba', correo: 'sara@correo.com', contrasena: 'clave123' };
const datosEntrega = { nombre: 'Sara Prueba', telefono: '3001234567', direccion: 'Calle 1 # 2-3' };
let token = '';

// Crea un usuario nuevo y devuelve su token (crear productos exige sesión iniciada)
async function obtenerToken() {
    const correo = 'productos' + Date.now() + '@correo.com';
    await request(app).post('/api/registro').send({ nombre: 'Sara Productos', correo, contrasena: 'clave123' });
    const login = await request(app).post('/api/login').send({ correo, contrasena: 'clave123' });
    return login.body.token;
}

describe('Catálogo y página principal', () => {
    test('GET /api/categorias devuelve 8 categorías', async () => {
        const res = await request(app).get('/api/categorias');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveLength(8);
    });

    test('GET /api/productos devuelve los 41 productos', async () => {
        const res = await request(app).get('/api/productos');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveLength(41);
    });

    test('GET /api/productos?buscar=ramo devuelve 6 ramos', async () => {
        const res = await request(app).get('/api/productos?buscar=ramo');
        expect(res.body).toHaveLength(6);
    });

    test('El buscador ignora las tildes (exotico encuentra exótico)', async () => {
        const res = await request(app).get('/api/productos?buscar=exotico');
        expect(res.body).toHaveLength(8);
    });

    test('GET /api/destacados devuelve 4 productos', async () => {
        const res = await request(app).get('/api/destacados');
        expect(res.body).toHaveLength(4);
    });

    test('GET /api/extras devuelve 8 extras', async () => {
        const res = await request(app).get('/api/extras');
        expect(res.body).toHaveLength(8);
    });

    test('POST /api/productos sin sesión devuelve 401', async () => {
        const res = await request(app).post('/api/productos').send({ nombre: 'Ramo prueba', precio: 50000 });
        expect(res.statusCode).toBe(401);
    });

    test('POST /api/productos crea un producto con sesión (201)', async () => {
        const tokenProductos = await obtenerToken();
        const res = await request(app).post('/api/productos').set('Authorization', 'Bearer ' + tokenProductos)
            .send({ nombre: 'Ramo prueba', precio: 50000 });
        expect(res.statusCode).toBe(201);
    });

    test('POST /api/productos sin precio devuelve 400', async () => {
        const tokenProductos = await obtenerToken();
        const res = await request(app).post('/api/productos').set('Authorization', 'Bearer ' + tokenProductos)
            .send({ nombre: 'Sin precio' });
        expect(res.statusCode).toBe(400);
    });
});

describe('Usuarios', () => {
    test('Registro correcto devuelve 201', async () => {
        const res = await request(app).post('/api/registro').send(usuarioPrueba);
        expect(res.statusCode).toBe(201);
    });

    test('Registro con contraseña corta devuelve 400', async () => {
        const res = await request(app).post('/api/registro')
            .send({ nombre: 'Ana', correo: 'ana@correo.com', contrasena: '123' });
        expect(res.statusCode).toBe(400);
    });

    test('Registro con correo inválido devuelve 400', async () => {
        const res = await request(app).post('/api/registro')
            .send({ nombre: 'Ana', correo: 'correo-malo', contrasena: 'clave123' });
        expect(res.statusCode).toBe(400);
    });

    test('Registro con correo repetido devuelve 409', async () => {
        const res = await request(app).post('/api/registro').send(usuarioPrueba);
        expect(res.statusCode).toBe(409);
    });

    test('Login correcto devuelve 200 y un token', async () => {
        const res = await request(app).post('/api/login')
            .send({ correo: usuarioPrueba.correo, contrasena: usuarioPrueba.contrasena });
        expect(res.statusCode).toBe(200);
        expect(res.body.token).toBeTruthy();
        token = res.body.token;
    });

    test('Login con contraseña incorrecta devuelve 401', async () => {
        const res = await request(app).post('/api/login')
            .send({ correo: usuarioPrueba.correo, contrasena: 'incorrecta' });
        expect(res.statusCode).toBe(401);
    });

    test('Login sin datos devuelve 400', async () => {
        const res = await request(app).post('/api/login').send({});
        expect(res.statusCode).toBe(400);
    });
});

describe('Contacto', () => {
    test('Mensaje correcto devuelve 201', async () => {
        const res = await request(app).post('/api/contacto')
            .send({ nombre: 'Sara', correo: 'sara@correo.com', mensaje: 'Hola' });
        expect(res.statusCode).toBe(201);
    });

    test('Mensaje sin texto devuelve 400', async () => {
        const res = await request(app).post('/api/contacto').send({ nombre: 'Sara', correo: 'sara@correo.com' });
        expect(res.statusCode).toBe(400);
    });
});

describe('Pedidos', () => {
    test('Pedido sin sesión devuelve 401', async () => {
        const res = await request(app).post('/api/pedidos').send({});
        expect(res.statusCode).toBe(401);
    });

    test('Pedido con carrito vacío devuelve 400', async () => {
        const res = await request(app).post('/api/pedidos').set('Authorization', 'Bearer ' + token)
            .send({ ...datosEntrega, fechaEntrega: fecha(1), items: [] });
        expect(res.statusCode).toBe(400);
    });

    test('Pedido sin datos de entrega devuelve 400', async () => {
        const res = await request(app).post('/api/pedidos').set('Authorization', 'Bearer ' + token)
            .send({ fechaEntrega: fecha(1), items: [{ nombre: 'Peluche', cantidad: 1 }] });
        expect(res.statusCode).toBe(400);
    });

    test('Pedido con fecha pasada devuelve 400', async () => {
        const res = await request(app).post('/api/pedidos').set('Authorization', 'Bearer ' + token)
            .send({ ...datosEntrega, fechaEntrega: fecha(-1), items: [{ nombre: 'Peluche', cantidad: 1 }] });
        expect(res.statusCode).toBe(400);
    });

    test('Pedido con un producto que no existe devuelve 400', async () => {
        const res = await request(app).post('/api/pedidos').set('Authorization', 'Bearer ' + token)
            .send({ ...datosEntrega, fechaEntrega: fecha(1), items: [{ nombre: 'Producto falso', cantidad: 1 }] });
        expect(res.statusCode).toBe(400);
    });

    test('Pedido correcto devuelve 201 y calcula el total en el servidor', async () => {
        const res = await request(app).post('/api/pedidos').set('Authorization', 'Bearer ' + token)
            .send({
                ...datosEntrega,
                fechaEntrega: fecha(1),
                items: [{ nombre: 'Cilindro de 24 rosas', cantidad: 2 }, { nombre: 'Peluche', cantidad: 1 }]
            });
        expect(res.statusCode).toBe(201);
        expect(res.body.pedido.total).toBe(215000);
    });

    test('El usuario consulta sus pedidos (1 pedido)', async () => {
        const res = await request(app).get('/api/pedidos').set('Authorization', 'Bearer ' + token);
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveLength(1);
    });

    test('Después de cerrar sesión, el token ya no sirve (401)', async () => {
        await request(app).post('/api/logout').set('Authorization', 'Bearer ' + token);
        const res = await request(app).get('/api/pedidos').set('Authorization', 'Bearer ' + token);
        expect(res.statusCode).toBe(401);
    });
});