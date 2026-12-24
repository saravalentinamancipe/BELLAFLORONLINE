// Verificación de los ajustes: ejecuta los casos 021 a 037 y compara lo esperado con lo obtenido.
const app = require('./app');
const servidor = app.listen(0, async () => {
    const base = 'http://localhost:' + servidor.address().port;
    const enviar = async (metodo, ruta, cuerpo, token) => {
        const r = await fetch(base + ruta, {
            method: metodo,
            headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
            body: cuerpo ? JSON.stringify(cuerpo) : undefined
        });
        let datos = null;
        try { datos = await r.json(); } catch (e) { datos = null; }
        return { estado: r.status, datos };
    };
    const filas = [];
    const caso = (numero, nombre, esperado, obtenido) => {
        const ok = String(esperado) === String(obtenido);
        filas.push({ ok, texto: numero + ' | ' + nombre + ' | esperado ' + esperado + ' | obtenido ' + obtenido + ' | ' + (ok ? 'OK' : 'FALLA') });
    };

    await enviar('POST', '/api/registro', { nombre: 'Ana', correo: 'ana@ejemplo.com', contrasena: 'abc12345' });
    const login = await enviar('POST', '/api/login', { correo: 'ana@ejemplo.com', contrasena: 'abc12345' });
    const token = login.datos.token;
    const bail = (await enviar('GET', '/api/productos?buscar=baileys')).datos[0];
    const pedido = { nombre: 'Ana', telefono: '3000000000', direccion: 'Calle 1', fechaEntrega: '2099-12-31', items: [{ nombre: bail.nombre, cantidad: 1 }] };

    let r;
    r = await enviar('POST', '/api/productos', { nombre: 'Prueba', precio: 1000 });
    caso('021', 'Crear producto sin iniciar sesion', 401, r.estado);
    r = await enviar('POST', '/api/productos', { nombre: 'Precio negativo', precio: -5000 }, token);
    caso('022', 'Crear producto con precio negativo', 400, r.estado);
    r = await enviar('POST', '/api/productos', { nombre: 'Categoria falsa', precio: 10, categoria: 'inexistente' }, token);
    caso('023', 'Crear producto con categoria que no existe', 400, r.estado);
    r = await enviar('POST', '/api/registro', { nombre: 12345, correo: 'c@ejemplo.com', contrasena: 'abc12345' });
    caso('024', 'Registro con nombre que no es texto', 400, r.estado);
    r = await enviar('POST', '/api/registro', { nombre: 'D', correo: 'd@ejemplo.com', contrasena: 1234567 });
    caso('025', 'Registro con contrasena que no es texto', 400, r.estado);
    r = await enviar('POST', '/api/pedidos', { ...pedido, fechaEntrega: '2030-99-99' }, token);
    caso('026', 'Pedido con fecha imposible 2030-99-99', 400, r.estado);
    r = await enviar('POST', '/api/pedidos', { ...pedido, fechaEntrega: '2027-02-31' }, token);
    caso('027', 'Pedido con fecha inexistente 2027-02-31', 400, r.estado);
    r = await enviar('POST', '/api/registro', { nombre: 'Ana', correo: 'ANA@EJEMPLO.COM', contrasena: 'abc12345' });
    caso('028', 'Registro con correo repetido en mayusculas', 409, r.estado);
    r = await enviar('POST', '/api/pedidos', { ...pedido, items: [{ nombre: bail.nombre, cantidad: 1.5 }] }, token);
    caso('029', 'Pedido con cantidad decimal', 400, r.estado);
    r = await enviar('POST', '/api/pedidos', { ...pedido, items: [{ nombre: 'Inexistente', cantidad: 1 }] }, token);
    caso('030', 'Pedido con un producto que no existe', 400, r.estado);
    r = await enviar('POST', '/api/pedidos', { ...pedido, items: [] }, token);
    caso('031', 'Pedido con el carrito vacio', 400, r.estado);
    r = await enviar('POST', '/api/contacto', { nombre: 'Ana', correo: 'x', mensaje: 'Hola' });
    caso('032', 'Contacto con correo invalido', 400, r.estado);
    r = await enviar('GET', '/api/extras');
    caso('034', 'Listar los extras', '200 y 8', r.estado + ' y ' + r.datos.length);
    r = await enviar('GET', '/api/categorias');
    const destacados = await enviar('GET', '/api/destacados');
    caso('035', 'Listar categorias y destacados', '8 y 4', r.datos.length + ' y ' + destacados.datos.length);
    r = await enviar('POST', '/api/login', { correo: 'ana@ejemplo.com', contrasena: 1234567 });
    caso('036', 'Login con contrasena que no es texto', 400, r.estado);
    r = await enviar('POST', '/api/productos', { nombre: 'Ramo de prueba', precio: 85000, categoria: 'ramos' }, token);
    caso('037', 'Crear producto valido con sesion', 201, r.estado);
    r = await enviar('POST', '/api/pedidos', pedido, token);
    caso('038', 'Pedido valido con fecha real', 201, r.estado);
    r = await enviar('POST', '/api/logout', null, token);
    const despues = await enviar('GET', '/api/pedidos', null, token);
    caso('033', 'Cerrar sesion y consultar pedidos', '200 y 401', r.estado + ' y ' + despues.estado);

    filas.sort((a, b) => a.texto.localeCompare(b.texto));
    console.log(filas.map((f) => f.texto).join('\n'));
    const fallas = filas.filter((f) => !f.ok).length;
    console.log('\nCasos: ' + filas.length + ' | Correctos: ' + (filas.length - fallas) + ' | Con falla: ' + fallas);
    servidor.close();
});
