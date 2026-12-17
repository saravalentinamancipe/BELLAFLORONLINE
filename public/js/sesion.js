// Maneja el estado de la sesión en el menú de todas las páginas.
// Si hay sesión iniciada, el enlace "Ingresar" cambia a "Salir (nombre)".

(function () {
    const enlace = document.getElementById('enlaceSesion');
    if (!enlace) {
        return;
    }
    const token = localStorage.getItem('token');
    const nombre = localStorage.getItem('usuarioNombre');
    if (token && nombre) {
        enlace.textContent = 'Salir (' + nombre.split(' ')[0] + ')';
        enlace.href = '#';
        enlace.addEventListener('click', async (evento) => {
            evento.preventDefault();
            try {
                await fetch('/api/logout', {
                    method: 'POST',
                    headers: { Authorization: 'Bearer ' + token }
                });
            } catch (error) {
                // Si el servidor no responde, igual se cierra la sesión local
            }
            localStorage.removeItem('token');
            localStorage.removeItem('usuarioNombre');
            window.location.href = 'Paginaprincipal.html';
        });
    }
})();