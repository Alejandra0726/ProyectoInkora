const listaUsuarios =
    document.getElementById("listaUsuarios");

const buscarUsuario =
    document.getElementById("buscarUsuario");

const mensajeUsuarios =
    document.getElementById("mensajeUsuarios");

const detalleUsuario =
    document.getElementById("detalleUsuario");

const mensajeDetalle =
    document.getElementById("mensajeDetalle");

const btnActualizar =
    document.getElementById("btnActualizar");

const btnCerrarDetalle =
    document.getElementById("btnCerrarDetalle");

const formulario =
    document.getElementById("FormEditarUsuario");

const btnEditarUsuario =
    document.getElementById("btnEditarUsuario");

const btnEliminarUsuario =
    document.getElementById("btnEliminarUsuario");

const btnGuardarUsuario =
    document.getElementById("btnGuardarUsuario");

const btnCancelarEdicion =
    document.getElementById("btnCancelarEdicion");

const accionesConsulta =
    document.getElementById("accionesConsulta");

const accionesEdicion =
    document.getElementById("accionesEdicion");

const avisoEdicion =
    document.getElementById("avisoEdicion");

const dialogoEliminar =
    document.getElementById("dialogoEliminarUsuario");

const btnCancelarEliminar =
    document.getElementById("btnCancelarEliminar");

const btnConfirmarEliminar =
    document.getElementById("btnConfirmarEliminar");

const mensajeEliminar =
    document.getElementById("mensajeEliminarUsuario");

let usuarios = [];

let usuarioSeleccionado = null;

let procesando = false;


// CAMPOS EDITABLES

const campos = {

    nombre: document.getElementById("detalleNombre"),

    apellido: document.getElementById("detalleApellido"),

    tipo_documento: document.getElementById(
        "detalleTipoDocumento"
    ),

    documento: document.getElementById("detalleDocumento"),

    correo: document.getElementById("detalleCorreo"),

    telefono: document.getElementById("detalleTelefono"),

    direccion: document.getElementById("detalleDireccion"),

    fecha_nacimiento: document.getElementById(
        "detalleFechaNacimiento"
    )

};


// SOLICITAR API

async function solicitarApi(metodo, datos){

    const opciones = {

        method: metodo,

        headers: {

            "Content-Type": "application/json"

        },

        credentials: "same-origin",

        cache: "no-store"

    };

    if(datos){

        opciones.body = JSON.stringify(datos);

    }

    const respuesta = await fetch(

        "../../Modelo/gestionarUsuarios.php",

        opciones

    );

    const resultado = await respuesta.json();

    if(respuesta.status === 401){

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");

    }

    if(respuesta.status === 403){

        window.location.href =
            "../Account/AccesoDenegado.html";

        throw new Error("No tienes permisos");

    }

    if(!respuesta.ok || !resultado.success){

        throw new Error(

            resultado.mensaje || "Error en la solicitud"

        );

    }

    return resultado;

}


// MOSTRAR MENSAJES

function mostrarMensaje(elemento, mensaje, tipo){

    elemento.textContent = mensaje;

    elemento.className = "ua-mensaje";

    if(tipo){

        elemento.classList.add(tipo);

    }

}


// CARGAR USUARIOS

async function cargarUsuarios(mensaje = ""){

    try{

        btnActualizar.disabled = true;

        mostrarMensaje(mensajeUsuarios, "");

        cerrarDetalle();

        const resultado = await solicitarApi("GET");

        usuarios = resultado.clientes;

        mostrarIndicadores();

        filtrarUsuarios();

        if(mensaje){

            mostrarMensaje(

                mensajeUsuarios,

                mensaje,

                "exito"

            );

        }

    }catch(error){

        mostrarMensaje(

            mensajeUsuarios,

            error.message,

            "error"

        );

    }finally{

        btnActualizar.disabled = false;

    }

}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    document.getElementById("totalClientes").textContent =

        usuarios.length;

}


// MOSTRAR USUARIOS

function mostrarUsuarios(usuariosFiltrados){

    listaUsuarios.innerHTML = "";

    document.getElementById("cantidadResultados").textContent =

        "Mostrando " + usuariosFiltrados.length +

        " de " + usuarios.length + " clientes";

    if(usuariosFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 7;

        celda.textContent = "No se encontraron clientes";

        fila.appendChild(celda);

        listaUsuarios.appendChild(fila);

        return;

    }

    usuariosFiltrados.forEach(usuario => {

        const fila = document.createElement("tr");

        // ID

        const id = document.createElement("td");

        id.textContent = usuario.id_usuario;

        // NOMBRE

        const nombre = document.createElement("td");

        nombre.textContent =

            usuario.nombre + " " + (usuario.apellido || "");

        // DOCUMENTO

        const documento = document.createElement("td");

        documento.textContent = usuario.documento;

        // CORREO

        const correo = document.createElement("td");

        correo.textContent = usuario.correo;

        // TELEFONO

        const telefono = document.createElement("td");

        telefono.textContent =

            usuario.telefono || "Sin registrar";

        // ROL

        const rol = document.createElement("td");

        const estadoRol = document.createElement("span");

        estadoRol.className = "estado verde";

        estadoRol.textContent = "Cliente";

        rol.appendChild(estadoRol);

        // ACCIONES

        const acciones = document.createElement("td");

        const botonConsultar = document.createElement("button");

        botonConsultar.type = "button";

        botonConsultar.className = "panel-btn ua-btn-consultar";

        botonConsultar.innerHTML = `

            <i class="bi bi-person-lines-fill"></i>

            Consultar

        `;

        botonConsultar.addEventListener("click", function(){

            mostrarDetalle(usuario);

        });

        acciones.appendChild(botonConsultar);

        fila.appendChild(id);

        fila.appendChild(nombre);

        fila.appendChild(documento);

        fila.appendChild(correo);

        fila.appendChild(telefono);

        fila.appendChild(rol);

        fila.appendChild(acciones);

        listaUsuarios.appendChild(fila);

    });

}


// FILTRAR USUARIOS

function filtrarUsuarios(){

    const busqueda =

        buscarUsuario.value.toLowerCase().trim();

    const filtrados = usuarios.filter(usuario => {

        const nombreCompleto =

            usuario.nombre + " " + (usuario.apellido || "");

        return nombreCompleto.toLowerCase().includes(busqueda) ||

            String(usuario.documento || "").includes(busqueda) ||

            (usuario.correo || "").toLowerCase().includes(busqueda) ||

            String(usuario.telefono || "").includes(busqueda);

    });

    mostrarUsuarios(filtrados);

}


// CARGAR CAMPOS DEL USUARIO

function cargarCampos(usuario){

    document.getElementById("detalleIdUsuario").value =

        usuario.id_usuario;

    Object.keys(campos).forEach(campo => {

        campos[campo].value = usuario[campo] ?? "";

    });

    document.getElementById("detalleRol").value = "Cliente";

    const nombreCompleto =

        usuario.nombre + " " + (usuario.apellido || "");

    document.getElementById("nombreCompletoUsuario").textContent =

        nombreCompleto.trim();

    document.getElementById("correoIdentidadUsuario").textContent =

        usuario.correo;

    const inicialNombre =

        (usuario.nombre || "").charAt(0);

    const inicialApellido =

        (usuario.apellido || "").charAt(0);

    document.getElementById("avatarUsuario").textContent =

        (inicialNombre + inicialApellido).toUpperCase();

}


// MOSTRAR DETALLE

function mostrarDetalle(usuario){

    if(procesando){

        return;

    }

    usuarioSeleccionado = usuario;

    cargarCampos(usuario);

    configurarEdicion(false);

    mostrarMensaje(mensajeDetalle, "");

    detalleUsuario.hidden = false;

    detalleUsuario.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// CONFIGURAR MODO EDICION

function configurarEdicion(editar){

    Object.values(campos).forEach(campo => {

        campo.readOnly = !editar;

    });

    accionesConsulta.hidden = editar;

    accionesEdicion.hidden = !editar;

    avisoEdicion.hidden = !editar;

    detalleUsuario.classList.toggle(

        "ua-editando",

        editar

    );

    document.getElementById("tituloDetalle").textContent =

        editar

            ? "Editar información del cliente"

            : "Detalle del cliente";

}


// EDITAR USUARIO

function editarUsuario(){

    if(!usuarioSeleccionado || procesando){

        return;

    }

    configurarEdicion(true);

    mostrarMensaje(mensajeDetalle, "");

    campos.nombre.focus();

}


// CANCELAR EDICION

function cancelarEdicion(){

    if(!usuarioSeleccionado || procesando){

        return;

    }

    cargarCampos(usuarioSeleccionado);

    configurarEdicion(false);

    mostrarMensaje(mensajeDetalle, "");

}


// CERRAR DETALLE

function cerrarDetalle(){

    if(procesando){

        return;

    }

    detalleUsuario.hidden = true;

    usuarioSeleccionado = null;

    configurarEdicion(false);

    formulario.reset();

    mostrarMensaje(mensajeDetalle, "");

}


// GUARDAR CAMBIOS

async function guardarUsuario(evento){

    evento.preventDefault();

    if(!usuarioSeleccionado || procesando){

        return;

    }

    if(!formulario.reportValidity()){

        return;

    }

    const datos = {

        id_usuario: usuarioSeleccionado.id_usuario

    };

    Object.keys(campos).forEach(campo => {

        datos[campo] = campos[campo].value.trim();

    });

    try{

        configurarProcesando(true);

        btnGuardarUsuario.innerHTML = `

            <i class="bi bi-hourglass-split"></i>

            Guardando...

        `;

        mostrarMensaje(mensajeDetalle, "");

        const resultado = await solicitarApi(

            "PUT",

            datos

        );

        configurarProcesando(false);

        await cargarUsuarios(resultado.mensaje);

        const usuarioActualizado = usuarios.find(usuario =>

            Number(usuario.id_usuario) ===

            Number(datos.id_usuario)

        );

        if(usuarioActualizado){

            mostrarDetalle(usuarioActualizado);

            mostrarMensaje(

                mensajeDetalle,

                resultado.mensaje,

                "exito"

            );

        }

    }catch(error){

        mostrarMensaje(

            mensajeDetalle,

            error.message,

            "error"

        );

    }finally{

        configurarProcesando(false);

        btnGuardarUsuario.innerHTML = `

            <i class="bi bi-check2-circle"></i>

            Guardar cambios

        `;

    }

}


// ABRIR CONFIRMACION DE ELIMINACION

function confirmarEliminarUsuario(){

    if(!usuarioSeleccionado || procesando){

        return;

    }

    document.getElementById(
        "nombreEliminarUsuario"
    ).textContent =

        usuarioSeleccionado.nombre + " " +

        (usuarioSeleccionado.apellido || "");

    mostrarMensaje(mensajeEliminar, "");

    dialogoEliminar.showModal();

    btnCancelarEliminar.focus();

}


// ELIMINAR USUARIO

async function eliminarUsuario(){

    if(!usuarioSeleccionado || procesando){

        return;

    }

    const datos = {

        id_usuario: usuarioSeleccionado.id_usuario

    };

    try{

        configurarProcesando(true);

        btnConfirmarEliminar.innerHTML = `

            <i class="bi bi-hourglass-split"></i>

            Eliminando...

        `;

        mostrarMensaje(mensajeEliminar, "");

        const resultado = await solicitarApi(

            "DELETE",

            datos

        );

        configurarProcesando(false);

        dialogoEliminar.close();

        cerrarDetalle();

        await cargarUsuarios(resultado.mensaje);

    }catch(error){

        mostrarMensaje(

            mensajeEliminar,

            error.message,

            "error"

        );

    }finally{

        configurarProcesando(false);

        btnConfirmarEliminar.innerHTML = `

            <i class="bi bi-trash3"></i>

            Eliminar usuario

        `;

    }

}


// CONTROLAR PETICIONES EN PROCESO

function configurarProcesando(estado){

    procesando = estado;

    btnGuardarUsuario.disabled = estado;

    btnCancelarEdicion.disabled = estado;

    btnCerrarDetalle.disabled = estado;

    btnEditarUsuario.disabled = estado;

    btnEliminarUsuario.disabled = estado;

    btnActualizar.disabled = estado;

    btnConfirmarEliminar.disabled = estado;

    btnCancelarEliminar.disabled = estado;

    Object.values(campos).forEach(campo => {

        campo.disabled = estado;

    });

}


// EVENTOS

buscarUsuario.addEventListener(

    "input",

    filtrarUsuarios

);

btnActualizar.addEventListener(

    "click",

    function(){

        cargarUsuarios();

    }

);

btnCerrarDetalle.addEventListener(

    "click",

    cerrarDetalle

);

btnEditarUsuario.addEventListener(

    "click",

    editarUsuario

);

btnCancelarEdicion.addEventListener(

    "click",

    cancelarEdicion

);

formulario.addEventListener(

    "submit",

    guardarUsuario

);

btnEliminarUsuario.addEventListener(

    "click",

    confirmarEliminarUsuario

);

btnConfirmarEliminar.addEventListener(

    "click",

    eliminarUsuario

);

btnCancelarEliminar.addEventListener(

    "click",

    function(){

        if(!procesando){

            dialogoEliminar.close();

        }

    }

);

dialogoEliminar.addEventListener(

    "cancel",

    function(evento){

        if(procesando){

            evento.preventDefault();

        }

    }

);


// INICIAR

cargarUsuarios();