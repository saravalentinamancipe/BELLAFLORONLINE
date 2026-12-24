// API y servidor web de Bella Flor.
// Entrega las páginas de la carpeta public y los servicios en /api.

const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const { categorias, productos, extras } = require('./data/productos');

const app = express();

// Middlewares: permiten peticiones externas y leer JSON
app.use(cors());
app.use(express.json());

// Entrega las páginas HTML y las imágenes de la carpeta public
app.use(express.static(path.join(__dirname, 'public')));

// Datos en memoria
const pedidos = [];
const usuarios = [];
const mensajes = [];
const sesiones = new Map();
let siguientePedido = 1;

// La dirección principal abre la página de inicio
app.get('/', (req, res) => {
    res.redirect('/Paginaprincipal.html');
});

// ---------- Funciones de apoyo ----------

// Quita tildes y mayúsculas para comparar textos al buscar
function normalizar(texto) {
    return String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Valida que el cuerpo tenga un nombre de texto y un precio numérico mayor que cero
function productoValido(cuerpo) {
    if (!cuerpo || typeof cuerpo.nombre !== 'string' || cuerpo.nombre.trim() === '') {
        return false;
    }
    return typeof cuerpo.precio === 'number' && Number.isFinite(cuerpo.precio) && cuerpo.precio > 0;
}

// Comprueba que una fecha AAAA-MM-DD exista de verdad (por ejemplo, rechaza 2027-02-31)
function fechaExiste(texto) {
    const [anio, mes, dia] = texto.split('-').map(Number);
    const fecha = new Date(anio, mes - 1, dia);
    return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
}

// Devuelve la fecha de hoy con formato AAAA-MM-DD (hora local)
function fechaHoy() {
    const ahora = new Date();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    return ahora.getFullYear() + '-' + mes + '-' + dia;
}

// Cifra una contraseña con una sal (cifrado de un solo sentido)
function cifrar(contrasena, sal) {
    return crypto.scryptSync(contrasena, sal, 64).toString('hex');
}

// Compara dos textos hexadecimales de forma segura
function iguales(a, b) {
    const bufferA = Buffer.from(a, 'hex');
    const bufferB = Buffer.from(b, 'hex');
    return bufferA.length === bufferB.length && crypto.timingSafeEqual(bufferA, bufferB);
}

// Valida el formato básico de un correo
function correoValido(correo) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo || '');
}

// Middleware: exige una sesión iniciada (token en el encabezado Authorization)
function requiereSesion(req, res, next) {
    const encabezado = req.headers.authorization || '';
    const token = encabezado.replace('Bearer ', '');
    const usuario = sesiones.get(token);
    if (!usuario) {
        return res.status(401).json({ mensaje: 'Debe iniciar sesion para continuar' });
    }
    req.usuario = usuario;
    req.token = token;
    return next();
}

// Revisa los datos del pedido; devuelve un texto de error o una cadena vacía
function validarPedido(cuerpo) {
    if (!cuerpo || !Array.isArray(cuerpo.items) || cuerpo.items.length === 0) {
        return 'El carrito esta vacio';
    }
    if (!cuerpo.nombre || !cuerpo.telefono || !cuerpo.direccion) {
        return 'Debe enviar nombre, telefono y direccion';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cuerpo.fechaEntrega || '')) {
        return 'Debe elegir una fecha de entrega valida';
    }
    if (!fechaExiste(cuerpo.fechaEntrega)) {
        return 'Debe elegir una fecha de entrega valida';
    }
    if (cuerpo.fechaEntrega < fechaHoy()) {
        return 'La fecha de entrega no puede ser anterior a hoy';
    }
    return '';
}

// ---------- Catálogo ----------

// CATEGORÍAS: lista de categorías del catálogo
app.get('/api/categorias', (req, res) => {
    res.status(200).json(categorias);
});

// PÁGINA PRINCIPAL: productos destacados
app.get('/api/destacados', (req, res) => {
    res.status(200).json(productos.filter((item) => item.destacado));
});

// CATÁLOGO: listar productos (opcional: ?buscar=texto y ?categoria=id)
app.get('/api/productos', (req, res) => {
    const { buscar, categoria } = req.query;
    let resultado = productos;
    if (categoria) {
        resultado = resultado.filter((item) => item.categoria === categoria);
    }
    if (buscar) {
        const texto = normalizar(buscar);
        resultado = resultado.filter((item) => normalizar(item.nombre).includes(texto));
    }
    res.status(200).json(resultado);
});

// CATÁLOGO: crear un producto nuevo (requiere sesión iniciada)
app.post('/api/productos', requiereSesion, (req, res) => {
    if (!productoValido(req.body)) {
        return res.status(400).json({ mensaje: 'Debe enviar nombre y un precio numerico mayor que cero' });
    }
    const categoria = req.body.categoria || 'ramos';
    if (!categorias.some((item) => item.id === categoria)) {
        return res.status(400).json({ mensaje: 'La categoria no existe' });
    }
    const nuevo = {
        id: Date.now(),
        categoria: categoria,
        nombre: req.body.nombre,
        precio: req.body.precio,
        imagen: req.body.imagen || '',
        destacado: false
    };
    productos.push(nuevo);
    return res.status(201).json(nuevo);
});

// CARRITO: lista de extras (chocolates, peluche, etc.)
app.get('/api/extras', (req, res) => {
    res.status(200).json(extras);
});

// ---------- Usuarios ----------

// REGISTRO: crear una cuenta
app.post('/api/registro', (req, res) => {
    const { nombre, correo, contrasena } = req.body || {};
    if (!nombre || !correo || !contrasena) {
        return res.status(400).json({ mensaje: 'Debe enviar nombre, correo y contrasena' });
    }
    if (typeof nombre !== 'string' || typeof correo !== 'string' || typeof contrasena !== 'string') {
        return res.status(400).json({ mensaje: 'Nombre, correo y contrasena deben ser texto' });
    }
    if (!correoValido(correo)) {
        return res.status(400).json({ mensaje: 'El correo no es valido' });
    }
    if (contrasena.length < 6) {
        return res.status(400).json({ mensaje: 'La contrasena debe tener minimo 6 caracteres' });
    }
    const correoLimpio = correo.trim().toLowerCase();
    if (usuarios.some((item) => item.correo === correoLimpio)) {
        return res.status(409).json({ mensaje: 'El correo ya esta registrado' });
    }
    const sal = crypto.randomBytes(16).toString('hex');
    usuarios.push({ nombre: nombre.trim(), correo: correoLimpio, sal, hash: cifrar(contrasena, sal) });
    return res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
});

// LOGIN: iniciar sesión y recibir un token
app.post('/api/login', (req, res) => {
    const { correo, contrasena } = req.body || {};
    if (!correo || !contrasena) {
        return res.status(400).json({ mensaje: 'Debe enviar correo y contrasena' });
    }
    if (typeof correo !== 'string' || typeof contrasena !== 'string') {
        return res.status(400).json({ mensaje: 'Correo y contrasena deben ser texto' });
    }
    const usuario = usuarios.find((item) => item.correo === String(correo).trim().toLowerCase());
    if (!usuario || !iguales(usuario.hash, cifrar(contrasena, usuario.sal))) {
        return res.status(401).json({ mensaje: 'Error en la autenticacion' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    sesiones.set(token, { nombre: usuario.nombre, correo: usuario.correo });
    return res.status(200).json({ mensaje: 'Autenticacion satisfactoria', token, nombre: usuario.nombre });
});

// LOGOUT: cerrar la sesión
app.post('/api/logout', requiereSesion, (req, res) => {
    sesiones.delete(req.token);
    res.status(200).json({ mensaje: 'Sesion cerrada' });
});

// ---------- Contacto ----------

// CONTACTO: recibir un mensaje del cliente
app.post('/api/contacto', (req, res) => {
    const { nombre, correo, mensaje } = req.body || {};
    if (!nombre || !correo || !mensaje) {
        return res.status(400).json({ mensaje: 'Debe enviar nombre, correo y mensaje' });
    }
    if (!correoValido(correo)) {
        return res.status(400).json({ mensaje: 'El correo no es valido' });
    }
    mensajes.push({ nombre, correo, mensaje, fecha: new Date().toISOString() });
    return res.status(201).json({ mensaje: 'Mensaje recibido. Pronto te contactaremos' });
});

// ---------- Pedidos (requieren sesión) ----------

// PEDIDOS: registrar un pedido con fecha de entrega
app.post('/api/pedidos', requiereSesion, (req, res) => {
    const error = validarPedido(req.body);
    if (error) {
        return res.status(400).json({ mensaje: error });
    }
    const catalogo = productos.concat(extras);
    const lineas = [];
    for (const item of req.body.items) {
        // El precio se toma del servidor, no del navegador
        const producto = catalogo.find((p) => p.nombre === item.nombre);
        const cantidad = Number(item.cantidad);
        if (!producto || !Number.isInteger(cantidad) || cantidad < 1) {
            return res.status(400).json({ mensaje: 'Producto o cantidad no valida: ' + item.nombre });
        }
        lineas.push({
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: cantidad,
            subtotal: producto.precio * cantidad
        });
    }
    const pedido = {
        id: siguientePedido++,
        usuario: req.usuario.correo,
        cliente: {
            nombre: req.body.nombre,
            telefono: req.body.telefono,
            direccion: req.body.direccion
        },
        fechaEntrega: req.body.fechaEntrega,
        items: lineas,
        total: lineas.reduce((suma, linea) => suma + linea.subtotal, 0),
        estado: 'Recibido'
    };
    pedidos.push(pedido);
    return res.status(201).json({ mensaje: 'Pedido registrado correctamente', pedido });
});

// PEDIDOS: cada usuario consulta solo sus pedidos
app.get('/api/pedidos', requiereSesion, (req, res) => {
    res.status(200).json(pedidos.filter((item) => item.usuario === req.usuario.correo));
});

module.exports = app;