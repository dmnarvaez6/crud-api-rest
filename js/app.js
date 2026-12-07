"use strict";

// ======================================================
// CONFIGURACIÓN
// ======================================================

const URL_API = "https://jsonplaceholder.typicode.com/users";

// Copia local de los registros.
// Permite actualizar la interfaz aunque JSONPlaceholder
// no guarde permanentemente POST, PUT y DELETE.
let usuarios = [];

// Número usado para asignar IDs temporales a nuevos usuarios.
let siguienteIdLocal = 11;


// ======================================================
// ELEMENTOS DEL DOM
// ======================================================

const formulario = document.querySelector("#formUsuario");
const idUsuarioInput = document.querySelector("#idUsuario");
const nombreInput = document.querySelector("#nombre");
const usuarioInput = document.querySelector("#usuario");
const correoInput = document.querySelector("#correo");
const telefonoInput = document.querySelector("#telefono");
const ciudadInput = document.querySelector("#ciudad");
const sitioWebInput = document.querySelector("#sitioWeb");

const tituloFormulario = document.querySelector("#tituloFormulario");
const btnGuardar = document.querySelector("#btnGuardar");
const btnCancelar = document.querySelector("#btnCancelar");

const btnCargar = document.querySelector("#btnCargar");
const btnBuscar = document.querySelector("#btnBuscar");
const btnMostrarTodos = document.querySelector("#btnMostrarTodos");
const btnLimpiar = document.querySelector("#btnLimpiar");
const buscarIdInput = document.querySelector("#buscarId");

const contenedorUsuarios = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");
const mensaje = document.querySelector("#mensaje");


// ======================================================
// EVENTOS
// ======================================================

document.addEventListener("DOMContentLoaded", cargarUsuarios);

formulario.addEventListener("submit", procesarFormulario);
btnCancelar.addEventListener("click", cancelarEdicion);
btnCargar.addEventListener("click", cargarUsuarios);
btnBuscar.addEventListener("click", buscarUsuarioPorId);
btnMostrarTodos.addEventListener("click", mostrarTodos);
btnLimpiar.addEventListener("click", limpiarResultados);

buscarIdInput.addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
        evento.preventDefault();
        buscarUsuarioPorId();
    }
});


// ======================================================
// READ: CONSULTAR TODOS LOS USUARIOS
// ======================================================

async function cargarUsuarios() {
    establecerCarga(true);
    mostrarMensaje("Consultando usuarios...", "info");

    try {
        const respuesta = await fetch(URL_API, {
            method: "GET"
        });

        validarRespuesta(respuesta);

        usuarios = await respuesta.json();

        const idMayor = Math.max(...usuarios.map(usuario => usuario.id));
        siguienteIdLocal = idMayor + 1;

        renderizarUsuarios(usuarios);

        mostrarMensaje(
            "Usuarios consultados correctamente mediante GET.",
            "exito"
        );

        console.log("GET - Usuarios recibidos:", usuarios);

    } catch (error) {
        console.error("Error en GET:", error);

        contenedorUsuarios.innerHTML = `
            <p class="estado">
                No fue posible cargar los usuarios.
            </p>
        `;

        actualizarContador(0);
        mostrarMensaje(error.message, "error");

    } finally {
        establecerCarga(false);
    }
}


// ======================================================
// READ: BUSCAR UN USUARIO POR ID
// ======================================================

async function buscarUsuarioPorId() {
    const id = Number(buscarIdInput.value);

    if (!Number.isInteger(id) || id <= 0) {
        mostrarMensaje(
            "Ingrese un ID válido, mayor que cero.",
            "error"
        );
        buscarIdInput.focus();
        return;
    }

    establecerCarga(true);
    mostrarMensaje(`Buscando el usuario con ID ${id}...`, "info");

    try {
        // Primero se comprueba la colección local.
        // Esto permite encontrar usuarios creados durante la sesión.
        const usuarioLocal = usuarios.find(usuario => usuario.id === id);

        if (usuarioLocal) {
            renderizarUsuarios([usuarioLocal]);

            mostrarMensaje(
                `Usuario con ID ${id} encontrado.`,
                "exito"
            );

            console.log("READ local - Usuario encontrado:", usuarioLocal);
            return;
        }

        const respuesta = await fetch(`${URL_API}/${id}`, {
            method: "GET"
        });

        validarRespuesta(respuesta);

        const usuarioEncontrado = await respuesta.json();

        if (!usuarioEncontrado.id) {
            throw new Error(`No existe un usuario con ID ${id}.`);
        }

        renderizarUsuarios([usuarioEncontrado]);

        mostrarMensaje(
            `Usuario con ID ${id} consultado mediante GET.`,
            "exito"
        );

        console.log("GET por ID - Usuario:", usuarioEncontrado);

    } catch (error) {
        console.error("Error al buscar usuario:", error);

        contenedorUsuarios.innerHTML = `
            <p class="estado">${error.message}</p>
        `;

        actualizarContador(0);
        mostrarMensaje(error.message, "error");

    } finally {
        establecerCarga(false);
    }
}


// ======================================================
// CREATE O UPDATE SEGÚN EL ESTADO DEL FORMULARIO
// ======================================================

async function procesarFormulario(evento) {
    evento.preventDefault();

    limpiarErrores();

    if (!validarFormulario()) {
        mostrarMensaje(
            "Revise los campos marcados antes de continuar.",
            "error"
        );
        return;
    }

    const datosUsuario = obtenerDatosFormulario();
    const id = Number(idUsuarioInput.value);

    if (id) {
        await actualizarUsuario(id, datosUsuario);
    } else {
        await crearUsuario(datosUsuario);
    }
}


// ======================================================
// CREATE: CREAR USUARIO
// ======================================================

async function crearUsuario(datosUsuario) {
    establecerFormularioBloqueado(true);
    mostrarMensaje("Creando usuario...", "info");

    try {
        const respuesta = await fetch(URL_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=UTF-8"
            },
            body: JSON.stringify(datosUsuario)
        });

        validarRespuesta(respuesta);

        const respuestaApi = await respuesta.json();

        // JSONPlaceholder suele devolver ID 11 en cada POST.
        // Se reemplaza por un ID local incremental para evitar duplicados.
        const nuevoUsuario = {
            ...datosUsuario,
            id: siguienteIdLocal
        };

        siguienteIdLocal++;
        usuarios.unshift(nuevoUsuario);

        renderizarUsuarios(usuarios);
        formulario.reset();

        mostrarMensaje(
            `Usuario "${nuevoUsuario.name}" creado correctamente mediante POST. ` +
            `ID de respuesta de la API: ${respuestaApi.id}.`,
            "exito"
        );

        console.log("POST - Respuesta de la API:", respuestaApi);
        console.log("POST - Usuario agregado localmente:", nuevoUsuario);

    } catch (error) {
        console.error("Error en POST:", error);
        mostrarMensaje(error.message, "error");

    } finally {
        establecerFormularioBloqueado(false);
    }
}


// ======================================================
// CARGAR DATOS EN EL FORMULARIO PARA EDITAR
// ======================================================

function prepararEdicion(id) {
    const usuarioSeleccionado = usuarios.find(
        usuario => usuario.id === id
    );

    if (!usuarioSeleccionado) {
        mostrarMensaje(
            "No fue posible encontrar el usuario seleccionado.",
            "error"
        );
        return;
    }

    idUsuarioInput.value = usuarioSeleccionado.id;
    nombreInput.value = usuarioSeleccionado.name;
    usuarioInput.value = usuarioSeleccionado.username;
    correoInput.value = usuarioSeleccionado.email;
    telefonoInput.value = usuarioSeleccionado.phone;
    ciudadInput.value = usuarioSeleccionado.address?.city ?? "";
    sitioWebInput.value = usuarioSeleccionado.website;

    tituloFormulario.textContent = "Actualizar usuario";
    btnGuardar.textContent = "Guardar cambios";
    btnCancelar.classList.remove("oculto");

    limpiarErrores();

    formulario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    nombreInput.focus();
}


// ======================================================
// UPDATE: ACTUALIZAR USUARIO
// ======================================================

async function actualizarUsuario(id, datosUsuario) {
    establecerFormularioBloqueado(true);
    mostrarMensaje(`Actualizando usuario con ID ${id}...`, "info");

    try {
        /*
         * JSONPlaceholder solo dispone de los usuarios originales
         * en las rutas /users/1 hasta /users/10.
         *
         * Los registros creados localmente tienen IDs superiores.
         * Para mostrar la operación en Network, se envía PUT a /users/1
         * cuando el registro es local, pero el ID lógico se mantiene.
         */
        const idPeticion = id <= 10 ? id : 1;

        const respuesta = await fetch(`${URL_API}/${idPeticion}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json; charset=UTF-8"
            },
            body: JSON.stringify({
                id: idPeticion,
                ...datosUsuario
            })
        });

        validarRespuesta(respuesta);

        const respuestaApi = await respuesta.json();

        const indice = usuarios.findIndex(usuario => usuario.id === id);

        if (indice === -1) {
            throw new Error(
                "El usuario que intenta actualizar ya no está disponible."
            );
        }

        usuarios[indice] = {
            id,
            ...datosUsuario
        };

        renderizarUsuarios(usuarios);
        cancelarEdicion(false);

        mostrarMensaje(
            `Usuario con ID ${id} actualizado correctamente mediante PUT.`,
            "exito"
        );

        console.log("PUT - Respuesta de la API:", respuestaApi);
        console.log("PUT - Registro actualizado:", usuarios[indice]);

    } catch (error) {
        console.error("Error en PUT:", error);
        mostrarMensaje(error.message, "error");

    } finally {
        establecerFormularioBloqueado(false);
    }
}


// ======================================================
// DELETE: ELIMINAR USUARIO
// ======================================================

async function eliminarUsuario(id) {
    const usuarioSeleccionado = usuarios.find(
        usuario => usuario.id === id
    );

    if (!usuarioSeleccionado) {
        mostrarMensaje(
            "El usuario seleccionado no se encuentra en la lista.",
            "error"
        );
        return;
    }

    const confirmar = window.confirm(
        `¿Está seguro de eliminar a "${usuarioSeleccionado.name}"?`
    );

    if (!confirmar) {
        return;
    }

    mostrarMensaje(`Eliminando usuario con ID ${id}...`, "info");

    try {
        // Para registros locales se usa una ruta válida de prueba.
        const idPeticion = id <= 10 ? id : 1;

        const respuesta = await fetch(`${URL_API}/${idPeticion}`, {
            method: "DELETE"
        });

        validarRespuesta(respuesta);

        usuarios = usuarios.filter(usuario => usuario.id !== id);

        renderizarUsuarios(usuarios);

        if (Number(idUsuarioInput.value) === id) {
            cancelarEdicion(false);
        }

        mostrarMensaje(
            `Usuario con ID ${id} eliminado correctamente mediante DELETE.`,
            "exito"
        );

        console.log(
            `DELETE - Usuario con ID ${id} eliminado de la interfaz.`
        );

    } catch (error) {
        console.error("Error en DELETE:", error);
        mostrarMensaje(error.message, "error");
    }
}


// ======================================================
// RENDERIZACIÓN DINÁMICA DEL DOM
// ======================================================

function renderizarUsuarios(listaUsuarios) {
    contenedorUsuarios.innerHTML = "";

    if (listaUsuarios.length === 0) {
        contenedorUsuarios.innerHTML = `
            <p class="estado">
                No existen usuarios para mostrar.
            </p>
        `;

        actualizarContador(0);
        return;
    }

    listaUsuarios.forEach(usuario => {
        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta-usuario");

        const sitioSeguro = normalizarSitioWeb(usuario.website);

        tarjeta.innerHTML = `
            <div class="tarjeta-encabezado">
                <div>
                    <h3>${escaparHTML(usuario.name)}</h3>

                    <p class="nombre-usuario">
                        @${escaparHTML(usuario.username)}
                    </p>
                </div>

                <span class="identificador">
                    ID: ${usuario.id}
                </span>
            </div>

            <dl class="datos-usuario">
                <div>
                    <dt>Correo electrónico</dt>
                    <dd>${escaparHTML(usuario.email)}</dd>
                </div>

                <div>
                    <dt>Teléfono</dt>
                    <dd>${escaparHTML(usuario.phone)}</dd>
                </div>

                <div>
                    <dt>Ciudad</dt>
                    <dd>
                        ${escaparHTML(usuario.address?.city ?? "Sin ciudad")}
                    </dd>
                </div>

                <div>
                    <dt>Sitio web</dt>
                    <dd>
                        <a
                            href="${escaparHTML(sitioSeguro)}"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            ${escaparHTML(usuario.website)}
                        </a>
                    </dd>
                </div>
            </dl>

            <div class="acciones">
                <button
                    type="button"
                    class="boton boton-editar"
                    data-accion="editar"
                    data-id="${usuario.id}"
                >
                    Editar
                </button>

                <button
                    type="button"
                    class="boton boton-eliminar"
                    data-accion="eliminar"
                    data-id="${usuario.id}"
                >
                    Eliminar
                </button>
            </div>
        `;

        contenedorUsuarios.appendChild(tarjeta);
    });

    actualizarContador(listaUsuarios.length);
}


// Delegación de eventos para los botones creados dinámicamente.
contenedorUsuarios.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
        return;
    }

    const id = Number(boton.dataset.id);
    const accion = boton.dataset.accion;

    if (accion === "editar") {
        prepararEdicion(id);
    }

    if (accion === "eliminar") {
        eliminarUsuario(id);
    }
});


// ======================================================
// VALIDACIONES
// ======================================================

function validarFormulario() {
    let formularioValido = true;

    const nombre = nombreInput.value.trim();
    const nombreUsuario = usuarioInput.value.trim();
    const correo = correoInput.value.trim();
    const telefono = telefonoInput.value.trim();
    const ciudad = ciudadInput.value.trim();
    const sitioWeb = sitioWebInput.value.trim();

    if (nombre.length < 3) {
        mostrarError(
            nombreInput,
            "errorNombre",
            "Ingrese un nombre de al menos 3 caracteres."
        );
        formularioValido = false;
    }

    if (nombreUsuario.length < 3) {
        mostrarError(
            usuarioInput,
            "errorUsuario",
            "Ingrese un usuario de al menos 3 caracteres."
        );
        formularioValido = false;
    }

    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!expresionCorreo.test(correo)) {
        mostrarError(
            correoInput,
            "errorCorreo",
            "Ingrese un correo electrónico válido."
        );
        formularioValido = false;
    }

    if (telefono.length < 7) {
        mostrarError(
            telefonoInput,
            "errorTelefono",
            "Ingrese un teléfono de al menos 7 caracteres."
        );
        formularioValido = false;
    }

    if (ciudad.length < 2) {
        mostrarError(
            ciudadInput,
            "errorCiudad",
            "Ingrese una ciudad válida."
        );
        formularioValido = false;
    }

    if (sitioWeb.length < 4 || !sitioWeb.includes(".")) {
        mostrarError(
            sitioWebInput,
            "errorSitioWeb",
            "Ingrese un sitio web válido, por ejemplo: misitio.com."
        );
        formularioValido = false;
    }

    return formularioValido;
}


function mostrarError(input, idElementoError, texto) {
    input.classList.add("input-error");
    document.querySelector(`#${idElementoError}`).textContent = texto;
}


function limpiarErrores() {
    document.querySelectorAll(".input-error").forEach(input => {
        input.classList.remove("input-error");
    });

    document.querySelectorAll(".error-campo").forEach(elemento => {
        elemento.textContent = "";
    });
}


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function obtenerDatosFormulario() {
    return {
        name: nombreInput.value.trim(),
        username: usuarioInput.value.trim(),
        email: correoInput.value.trim(),
        phone: telefonoInput.value.trim(),
        website: sitioWebInput.value
            .trim()
            .replace(/^https?:\/\//i, ""),
        address: {
            city: ciudadInput.value.trim()
        }
    };
}


function validarRespuesta(respuesta) {
    if (!respuesta.ok) {
        throw new Error(
            `Error HTTP ${respuesta.status}: ${respuesta.statusText}`
        );
    }
}


function cancelarEdicion(mostrarAviso = true) {
    formulario.reset();
    idUsuarioInput.value = "";

    tituloFormulario.textContent = "Registrar usuario";
    btnGuardar.textContent = "Crear usuario";
    btnCancelar.classList.add("oculto");

    limpiarErrores();

    if (mostrarAviso) {
        mostrarMensaje("La edición fue cancelada.", "info");
    }
}


function mostrarTodos() {
    buscarIdInput.value = "";
    renderizarUsuarios(usuarios);

    mostrarMensaje(
        "Se muestran todos los registros disponibles.",
        "info"
    );
}


function limpiarResultados() {
    contenedorUsuarios.innerHTML = `
        <p class="estado">
            Los resultados fueron limpiados.
            Presione "Cargar usuarios" para consultarlos nuevamente.
        </p>
    `;

    buscarIdInput.value = "";
    actualizarContador(0);

    mostrarMensaje("La interfaz fue limpiada.", "info");
}


function actualizarContador(cantidad) {
    const texto = cantidad === 1 ? "usuario" : "usuarios";
    totalUsuarios.textContent = `Total: ${cantidad} ${texto}`;
}


function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = `mensaje mensaje-${tipo}`;
}


function establecerCarga(cargando) {
    btnCargar.disabled = cargando;
    btnBuscar.disabled = cargando;

    btnCargar.textContent = cargando
        ? "Cargando..."
        : "Cargar usuarios";
}


function establecerFormularioBloqueado(bloqueado) {
    btnGuardar.disabled = bloqueado;

    if (bloqueado) {
        btnGuardar.textContent = "Procesando...";
        return;
    }

    btnGuardar.textContent = idUsuarioInput.value
        ? "Guardar cambios"
        : "Crear usuario";
}


function normalizarSitioWeb(sitioWeb) {
    if (/^https?:\/\//i.test(sitioWeb)) {
        return sitioWeb;
    }

    return `https://${sitioWeb}`;
}


// Evita insertar directamente HTML escrito por el usuario.
function escaparHTML(valor) {
    return String(valor)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}