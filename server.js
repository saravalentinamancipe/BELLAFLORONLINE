// Arranque del servidor de Bella Flor
const app = require('./app');

const puerto = 3000;

app.listen(puerto, () => {
    console.log('Bella Flor en http://localhost:' + puerto);
});