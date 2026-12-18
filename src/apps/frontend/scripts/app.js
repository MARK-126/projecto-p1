const API_URL = '/usuarios';

const usuariosLista = document.getElementById('usuarios-lista');
const contador = document.getElementById('contador');
const buscador = document.getElementById('buscador');
const usuarioForm = document.getElementById('usuario-form');
const formTitle = document.getElementById('form-title');
const formError = document.getElementById('form-error');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const usuarioIdInput = document.getElementById('usuario-id');
const firstNameInput = document.getElementById('first_name');
const lastNameInput = document.getElementById('last_name');
const emailInput = document.getElementById('email');
const dniInput = document.getElementById('dni');
const campos = [firstNameInput, lastNameInput, emailInput, dniInput];

let usuarios = [];
let editMode = false;

document.addEventListener('DOMContentLoaded', cargarUsuarios);

buscador.addEventListener('input', () => {
    mostrarUsuarios(filtrarUsuarios(buscador.value));
});

for (const campo of campos) {
    mostrarErrorCampo(campo, false);

    campo.addEventListener('blur', () => {
        campo.value = campo.value.trim();
        if (campo.value) {
            marcarCampo(campo);
        }
    });

    campo.addEventListener('input', () => {
        if (campo.getAttribute('aria-invalid') === 'true') {
            marcarCampo(campo);
        }
    });
}

usuarioForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.textContent = '';

    const invalidos = validarFormulario();
    if (invalidos.length > 0) {
        invalidos[0].focus();
        return;
    }

    const usuario = {
        first_name: firstNameInput.value,
        last_name: lastNameInput.value,
        email: emailInput.value,
        dni: dniInput.value
    };

    submitBtn.disabled = true;
    if (editMode) {
        await actualizarUsuario(usuarioIdInput.value, usuario);
    } else {
        await crearUsuario(usuario);
    }
    submitBtn.disabled = false;
});

cancelBtn.addEventListener('click', resetForm);

usuariosLista.addEventListener('click', (e) => {
    const boton = e.target.closest('button[data-accion]');
    if (!boton) {
        return;
    }

    const id = Number(boton.closest('tr').dataset.id);
    if (boton.dataset.accion === 'editar') {
        editarUsuario(id);
    } else if (boton.dataset.accion === 'eliminar') {
        eliminarUsuario(id);
    }
});

function mostrarErrorCampo(campo, mostrar) {
    campo.setAttribute('aria-invalid', String(mostrar));

    const errorId = campo.dataset.error;
    const ids = (campo.getAttribute('aria-describedby') || '')
        .split(' ')
        .filter((id) => id && id !== errorId);
    if (mostrar) {
        ids.push(errorId);
    }

    if (ids.length > 0) {
        campo.setAttribute('aria-describedby', ids.join(' '));
    } else {
        campo.removeAttribute('aria-describedby');
    }
}

function marcarCampo(campo) {
    const invalido = !campo.validity.valid;
    mostrarErrorCampo(campo, invalido);
    return invalido;
}

function validarFormulario() {
    return campos.filter((campo) => {
        campo.value = campo.value.trim();
        return marcarCampo(campo);
    });
}

async function leerError(response) {
    try {
        const data = await response.json();
        return data.error || `Error ${response.status}`;
    } catch {
        return `Error ${response.status}`;
    }
}

function mostrarEstado(texto, clase) {
    const fila = document.createElement('tr');
    const celda = crearElemento('td', `estado ${clase || ''}`.trim(), texto);
    celda.colSpan = 4;
    fila.append(celda);
    usuariosLista.replaceChildren(fila);
}

async function cargarUsuarios() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(await leerError(response));
        }

        usuarios = await response.json();
        mostrarUsuarios(filtrarUsuarios(buscador.value));
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        contador.textContent = '';
        mostrarEstado('No se pudieron cargar los usuarios. Intentá de nuevo más tarde.', 'error');
    }
}

async function enviarUsuario(url, method, usuario, mensajeExito) {
    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(usuario)
        });

        if (!response.ok) {
            throw new Error(await leerError(response));
        }

        await cargarUsuarios();
        resetForm();
        mostrarMensaje(mensajeExito, 'success');
    } catch (error) {
        console.error(error);
        formError.textContent = error.message;
    }
}

function crearUsuario(usuario) {
    return enviarUsuario(API_URL, 'POST', usuario, 'Usuario creado.');
}

function actualizarUsuario(id, usuario) {
    return enviarUsuario(`${API_URL}/${id}`, 'PUT', usuario, 'Usuario actualizado.');
}

async function eliminarUsuario(id) {
    const usuario = usuarios.find((u) => u.id === id);
    const nombre = usuario ? `${usuario.first_name} ${usuario.last_name}` : 'este usuario';
    if (!confirm(`¿Eliminar a ${nombre}? Esta acción no se puede deshacer.`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) {
            throw new Error(await leerError(response));
        }

        if (editMode && Number(usuarioIdInput.value) === id) {
            resetForm();
        }
        await cargarUsuarios();
        mostrarMensaje('Usuario eliminado.', 'success');
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        mostrarMensaje(error.message, 'error');
    }
}

function filtrarUsuarios(texto) {
    const termino = texto.trim().toLowerCase();
    if (!termino) {
        return usuarios;
    }

    return usuarios.filter((usuario) =>
        `${usuario.first_name} ${usuario.last_name} ${usuario.email} ${usuario.dni}`
            .toLowerCase()
            .includes(termino)
    );
}

function crearElemento(tag, className, texto) {
    const elemento = document.createElement(tag);
    if (className) {
        elemento.className = className;
    }
    if (texto !== undefined) {
        elemento.textContent = texto;
    }
    return elemento;
}

function crearBoton(texto, accion, className, nombre) {
    const boton = crearElemento('button', `btn btn-small ${className}`, texto);
    boton.type = 'button';
    boton.dataset.accion = accion;
    boton.setAttribute('aria-label', `${texto} a ${nombre}`);
    return boton;
}

function crearFila(usuario) {
    const nombre = `${usuario.first_name} ${usuario.last_name}`;
    const fila = document.createElement('tr');
    fila.dataset.id = usuario.id;

    const celdaNombre = crearElemento('th', null, nombre);
    celdaNombre.scope = 'row';

    const celdaEmail = crearElemento('td', null, usuario.email);
    celdaEmail.dataset.label = 'Email';

    const celdaDni = crearElemento('td', null, usuario.dni);
    celdaDni.dataset.label = 'DNI';

    const celdaAcciones = crearElemento('td', 'acciones');
    celdaAcciones.append(
        crearBoton('Editar', 'editar', 'btn-secondary', nombre),
        crearBoton('Eliminar', 'eliminar', 'btn-danger', nombre)
    );

    fila.append(celdaNombre, celdaEmail, celdaDni, celdaAcciones);
    return fila;
}

function mostrarUsuarios(lista) {
    const total = usuarios.length;
    contador.textContent = lista.length === total
        ? `${total} usuario${total === 1 ? '' : 's'} registrado${total === 1 ? '' : 's'}`
        : `Mostrando ${lista.length} de ${total} usuarios`;

    if (lista.length === 0) {
        mostrarEstado(total === 0 ? 'No hay usuarios registrados.' : 'Ningún usuario coincide con la búsqueda.');
        return;
    }

    usuariosLista.replaceChildren(...lista.map(crearFila));
}

function editarUsuario(id) {
    const usuario = usuarios.find((u) => u.id === id);
    if (!usuario) {
        return;
    }

    resetForm();
    editMode = true;
    usuarioIdInput.value = usuario.id;
    firstNameInput.value = usuario.first_name;
    lastNameInput.value = usuario.last_name;
    emailInput.value = usuario.email;
    dniInput.value = usuario.dni;

    formTitle.textContent = `Editar usuario #${usuario.id}`;
    submitBtn.textContent = 'Guardar cambios';
    cancelBtn.hidden = false;

    usuarioForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    firstNameInput.focus({ preventScroll: true });
}

function resetForm() {
    editMode = false;
    usuarioForm.reset();
    usuarioIdInput.value = '';
    formError.textContent = '';
    for (const campo of campos) {
        mostrarErrorCampo(campo, false);
    }

    formTitle.textContent = 'Nuevo usuario';
    submitBtn.textContent = 'Guardar';
    cancelBtn.hidden = true;
}

function mostrarMensaje(texto, tipo) {
    const mensaje = crearElemento('div', `mensaje ${tipo}`, texto);
    mensaje.setAttribute('role', 'status');
    document.body.appendChild(mensaje);

    setTimeout(() => {
        mensaje.remove();
    }, 3000);
}
