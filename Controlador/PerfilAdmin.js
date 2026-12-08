const formularioPerfil =
    document.getElementById("FormPerfilAdmin");

const formularioContrasena =
    document.getElementById("FormCambiarContrasena");

const mensajePerfil =
    document.getElementById("mensajePerfil");

const mensajeContrasena =
    document.getElementById("mensajeContrasena");

const btnGuardarPerfil =
    document.getElementById("btnGuardarPerfil");

const btnCancelarPerfil =
    document.getElementById("btnCancelarPerfil");

const btnCambiarContrasena =
    document.getElementById("btnCambiarContrasena");

let perfil = null;


// SOLICITAR API

async function solicitarApi(metodo, datos, filtro = "perfil"){

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        },

        cache: "no-store"

    };


    if(datos){

        opciones.body = JSON.stringify(datos);

    }


    const respuesta = await fetch(

        "../../Modelo/gestionarPerfil.php?filtro=" + filtro,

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


// CARGAR PERFIL

async function cargarPerfil(){

    try{

        const resultado = await solicitarApi("GET");

        perfil = resultado.perfil;

        mostrarPerfil();

        btnGuardarPerfil.disabled = false;

        btnCancelarPerfil.disabled = false;

        btnCambiarContrasena.disabled = false;

        return true;

    }catch(error){

        mostrarMensaje(

            mensajePerfil,

            error.message,

            false

        );

        return false;

    }

}


// MOSTRAR PERFIL

function mostrarPerfil(){

    document.getElementById("nombre").value =

        perfil.nombre;


    document.getElementById("correo").value =

        perfil.correo;


    document.getElementById("rol").value =

        perfil.nombre_rol;


    document.getElementById("nombrePerfil").textContent =

        perfil.nombre;


    document.getElementById("correoPerfil").textContent =

        perfil.correo;


    document.getElementById("nombreEncabezado").textContent =

        perfil.nombre;

}


// MOSTRAR MENSAJES

function mostrarMensaje(elemento, mensaje, correcto){

    elemento.textContent = mensaje;


    if(correcto){

        elemento.className = "perfil-mensaje correcto";

    }else{

        elemento.className = "perfil-mensaje error";

    }

}


// VALIDAR PERFIL

function validarPerfil(datos){

    if(datos.nombre === "" ||
       datos.nombre.length > 100){

        throw new Error("Ingrese un nombre válido");

    }


    if(datos.correo === "" ||
       datos.correo.length > 100 ||
       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)){

        throw new Error("Ingrese un correo válido");

    }

}


// GUARDAR PERFIL

async function guardarPerfil(evento){

    evento.preventDefault();

    if(!perfil){

        return;

    }


    btnGuardarPerfil.disabled = true;

    btnCancelarPerfil.disabled = true;

    mensajePerfil.textContent = "";


    try{

        const datos = {

            nombre:

                document.getElementById("nombre").value.trim(),

            correo:

                document.getElementById("correo").value.trim()

        };


        validarPerfil(datos);


        if(datos.nombre === perfil.nombre &&
           datos.correo === perfil.correo){

            throw new Error("No has realizado ningún cambio");

        }


        const resultado = await solicitarApi(

            "PUT",

            datos,

            "perfil"

        );


        perfil.nombre = datos.nombre;

        perfil.correo = datos.correo;

        mostrarPerfil();


        mostrarMensaje(

            mensajePerfil,

            resultado.mensaje,

            true

        );


    }catch(error){

        mostrarMensaje(

            mensajePerfil,

            error.message,

            false

        );

    }finally{

        btnGuardarPerfil.disabled = false;

        btnCancelarPerfil.disabled = false;

    }

}


// CANCELAR CAMBIOS

function cancelarCambios(){

    if(perfil){

        mostrarPerfil();

    }

    mensajePerfil.textContent = "";

}


// VALIDAR CONTRASEÑAS

function validarContrasenas(datos){

    if(datos.contrasenaActual === ""){

        throw new Error(
            "Ingrese la contraseña actual"
        );

    }


    if(datos.nuevaContrasena.length < 8 ||
       new TextEncoder().encode(datos.nuevaContrasena).length > 72){

        throw new Error(
            "La nueva contraseña debe tener mínimo 8 caracteres y máximo 72 bytes"
        );

    }


    if(datos.nuevaContrasena !== datos.confirmarContrasena){

        throw new Error(
            "Las contraseñas no coinciden"
        );

    }


    if(datos.contrasenaActual === datos.nuevaContrasena){

        throw new Error(
            "La nueva contraseña debe ser diferente a la actual"
        );

    }

}


// CAMBIAR CONTRASEÑA

async function cambiarContrasena(evento){

    evento.preventDefault();

    if(!perfil){

        return;

    }


    btnCambiarContrasena.disabled = true;

    mensajeContrasena.textContent = "";


    try{

        const datos = {

            contrasenaActual:

                document.getElementById("contrasenaActual").value,

            nuevaContrasena:

                document.getElementById("nuevaContrasena").value,

            confirmarContrasena:

                document.getElementById("confirmarContrasena").value

        };


        validarContrasenas(datos);


        if(!confirm("¿Deseas actualizar tu contraseña?")){

            return;

        }


        const resultado = await solicitarApi(

            "PUT",

            datos,

            "contrasena"

        );


        formularioContrasena.reset();

        ocultarContrasenas();


        mostrarMensaje(

            mensajeContrasena,

            resultado.mensaje,

            true

        );


    }catch(error){

        mostrarMensaje(

            mensajeContrasena,

            error.message,

            false

        );

    }finally{

        btnCambiarContrasena.disabled = false;

    }

}


// MOSTRAR U OCULTAR CONTRASEÑA

function mostrarContrasena(boton){

    const idCampo = boton.dataset.campo;

    const campo = document.getElementById(idCampo);

    const icono = boton.querySelector("i");


    if(campo.type === "password"){

        campo.type = "text";

        icono.className = "bi bi-eye-slash";

        boton.setAttribute(

            "aria-label",

            "Ocultar contraseña"

        );

    }else{

        campo.type = "password";

        icono.className = "bi bi-eye";

        boton.setAttribute(

            "aria-label",

            "Mostrar contraseña"

        );

    }

}


// OCULTAR TODAS LAS CONTRASEÑAS

function ocultarContrasenas(){

    const botones = document.querySelectorAll(

        ".mostrar-contrasena"

    );


    botones.forEach(boton => {

        const campo = document.getElementById(

            boton.dataset.campo

        );

        campo.type = "password";

        boton.querySelector("i").className = "bi bi-eye";

        boton.setAttribute(

            "aria-label",

            "Mostrar contraseña"

        );

    });

}


// EVENTOS

formularioPerfil.addEventListener(

    "submit",

    guardarPerfil

);


btnCancelarPerfil.addEventListener(

    "click",

    cancelarCambios

);


formularioContrasena.addEventListener(

    "submit",

    cambiarContrasena

);


document.querySelectorAll(".mostrar-contrasena").forEach(boton => {

    boton.addEventListener("click", function(){

        mostrarContrasena(boton);

    });

});


cargarPerfil();