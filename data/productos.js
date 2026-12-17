// Datos de la tienda Bella Flor: categorías y productos del catálogo.

// Categorías: cada una tiene su imagen de título (banner) y su ancla en la página
const categorias = [
    { id: 'cilindros', nombre: 'Cajas cilíndricas', banner: 'img/Titulocajascilindricas.png', ancla: 'Cilindros' },
    { id: 'corazon', nombre: 'Cajas corazón', banner: 'img/Titulocajacorazon.png', ancla: 'cajacorazon' },
    { id: 'cuadrada', nombre: 'Cajas cuadradas', banner: 'img/titulocajacuadrada.png', ancla: 'cajacuadrada' },
    { id: 'ramos', nombre: 'Ramos', banner: 'img/Tituloramo.png', ancla: 'ramos' },
    { id: 'eternas', nombre: 'Rosas eternas', banner: 'img/tituloeternas.png', ancla: 'eternas' },
    { id: 'preservadas', nombre: 'Rosas preservadas', banner: 'img/titulorosaspreservadas.png', ancla: 'preservadas' },
    { id: 'coleccionBF', nombre: 'Colección Bella Flor', banner: 'img/Titulocoleccionbf.png', ancla: 'coleccionBF' },
    { id: 'floresylicor', nombre: 'Flores y licor', banner: 'img/Floresylicor.png', ancla: 'Floresylicor' }
];

// Crea un producto con la estructura estándar
function crear(id, categoria, nombre, precio, imagen, destacado = false) {
    return { id, categoria, nombre, precio, imagen: 'img/' + imagen, destacado };
}

const productos = [
    crear(1, 'cilindros', 'Cilindro de 24 rosas', 90000, 'cilindro de 24 rosas.png', true),
    crear(2, 'cilindros', 'Cilindro de 48 rosas', 130000, 'cilindro48.png', true),
    crear(3, 'cilindros', 'Cilindro de 72 rosas', 180000, 'cilindro72.png'),
    crear(4, 'cilindros', 'Cilindro exótico 01', 150000, 'cilindroexotico01.png'),
    crear(5, 'cilindros', 'Cilindro exótico 02', 150000, 'cilindroexotico02.png'),
    crear(6, 'cilindros', 'Cilindro exótico 03', 150000, 'cilindroexotico03.png'),
    crear(7, 'corazon', 'Corazón de 32 rosas', 150000, 'corazon32.png', true),
    crear(8, 'corazon', 'Corazón de 48 rosas', 180000, 'corazon48.png'),
    crear(9, 'corazon', 'Corazón de 72 rosas', 210000, 'corazon72.png'),
    crear(10, 'corazon', 'Corazón exótico 01', 180000, 'corazonexotico01.png'),
    crear(11, 'corazon', 'Corazón exótico 02', 180000, 'corazonexotico02.png'),
    crear(12, 'cuadrada', 'Cuadrado de 24 rosas', 90000, 'cuadrado24rosas.png'),
    crear(13, 'cuadrada', 'Cuadrado de 32 rosas', 130000, 'cuadrado32rosas.png'),
    crear(14, 'ramos', 'Ramo de 24 rosas', 90000, 'ramo24.png', true),
    crear(15, 'ramos', 'Ramo de 60 rosas', 120000, 'ramo60.png'),
    crear(16, 'ramos', 'Ramo de 80 rosas', 160000, 'ramo80.png'),
    crear(17, 'ramos', 'Ramo exótico 01', 160000, 'ramoexotico01.png'),
    crear(18, 'ramos', 'Ramo exótico 02', 160000, 'Ramoexotico02.png'),
    crear(19, 'ramos', 'Ramo exótico 03', 160000, 'ramoexotico03.png'),
    crear(20, 'eternas', '1 rosa eterna', 50000, 'rosaeternas1.png'),
    crear(21, 'eternas', '6 rosas eternas', 80000, 'rosaeterna6.png'),
    crear(22, 'eternas', '12 rosas eternas', 120000, 'rosaeterna12.png'),
    crear(23, 'preservadas', 'Rosa preservada roja', 130000, 'preservadaroja.png'),
    crear(24, 'preservadas', 'Rosa preservada rosada', 130000, 'preservadarosada.png'),
    crear(25, 'preservadas', 'Rosa preservada azul', 130000, 'preservadaazul.png'),
    crear(26, 'coleccionBF', 'Bombo Luxe', 130000, 'bomboluxe.png'),
    crear(27, 'coleccionBF', 'Strawbe Luxe', 115000, 'strawbeluxe.png'),
    crear(28, 'coleccionBF', 'Eclipse', 130000, 'Eclipse.png'),
    crear(29, 'coleccionBF', 'Eternal', 220000, 'Eternal.png'),
    crear(30, 'floresylicor', 'Baileys', 230000, 'Baileys.png'),
    crear(31, 'floresylicor', 'Baileys combo', 300000, 'Baileys combo.png'),
    crear(32, 'floresylicor', 'Buchannans', 370000, 'Buchannans .png'),
    crear(33, 'floresylicor', 'Buchannans combo', 400000, 'Buchannans combo.png'),
    crear(34, 'floresylicor', 'Jack Daniels', 260000, 'Jack Daniels.png'),
    crear(35, 'floresylicor', 'Jack Daniels combo', 320000, 'Jack Daniels combo.png'),
    crear(36, 'floresylicor', 'Bacardi', 190000, 'Bacardi.png'),
    crear(37, 'floresylicor', 'Bacardi combo', 230000, 'Bacardi combo.png'),
    crear(38, 'floresylicor', 'Smirnoff', 190000, 'Smirnoff .png'),
    crear(39, 'floresylicor', 'Smirnoff combo', 230000, 'Smirnoff combo.png'),
    crear(40, 'floresylicor', 'Smirnoff x2', 130000, 'Smirnoff 2.png'),
    crear(41, 'floresylicor', 'Cervezas', 120000, 'Cervezas.png')
];

// Extras que el cliente puede agregar en el carrito
const extras = [
    { id: 101, categoria: 'extras', nombre: 'Ferrero Rocher x3', precio: 10000, imagen: 'img/ferrero.png' },
    { id: 102, categoria: 'extras', nombre: 'Snickers x2 unidades', precio: 8000, imagen: 'img/snickers.png' },
    { id: 103, categoria: 'extras', nombre: 'Peluche', precio: 35000, imagen: 'img/Peluche.png' },
    { id: 104, categoria: 'extras', nombre: 'MyM', precio: 8000, imagen: 'img/mym.png' },
    { id: 105, categoria: 'extras', nombre: 'Chocolate Kitkat', precio: 8000, imagen: 'img/kitkat.png' },
    { id: 106, categoria: 'extras', nombre: 'Chocolatina Kinder x4 unidades', precio: 10000, imagen: 'img/kinder.png' },
    { id: 107, categoria: 'extras', nombre: 'Chocolatina jumbo mediana', precio: 6000, imagen: 'img/jumbo.png' },
    { id: 108, categoria: 'extras', nombre: 'Gomitas Trululu x4 unidades', precio: 12000, imagen: 'img/trululu.png' }
];

module.exports = { categorias, productos, extras };