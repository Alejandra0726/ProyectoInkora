const listaVendedores =
    document.getElementById("listaVendedores");

const formularioVendedor =
    document.getElementById("FormVendedor");

const seccionFormulario =
    document.getElementById("seccionFormulario");

const camposContrasena =
    document.getElementById("camposContrasena");

const buscarVendedor =
    document.getElementById("buscarVendedor");

const mensajeVendedores =
    document.getElementById("mensajeVendedores");

const btnActualizar =
    document.getElementById("btnActualizar");

const btnGuardar =
    document.getElementById("btnGuardar");

let vendedores = [];

let vendedorEditar = null;


// SOLICITAR API

async function solicitarApi(metodo, datos){

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        }

    };

    if(datos){

        opciones.body = JSON.stringify(datos);

    }

    const respuesta = await fetch(

        "../../Modelo/gestionarVendedores.php",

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


// CARGAR VENDEDORES

async function cargarVendedores(){

    try{

        btnActualizar.disabled = true;

        mensajeVendedores.textContent = "";

        const resultado = await solicitarApi("GET");

        vendedores = resultado.vendedores;

        mostrarIndicadores();

        filtrarVendedores();

    }catch(error){

        mensajeVendedores.textContent = error.message;

    }

    btnActualizar.disabled = false;

}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    document.getElementById("totalVendedores").textContent =

        vendedores.length;

}


// MOSTRAR VENDEDORES

function mostrarVendedores(vendedoresFiltrados){

    listaVendedores.innerHTML = "";

    document.getElementById("cantidadResultados").textContent =

        "Mostrando " + vendedoresFiltrados.length +

        " de " + vendedores.length + " vendedores";


    if(vendedoresFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 5;

        celda.textContent = "No se encontraron vendedores";

        fila.appendChild(celda);

        listaVendedores.appendChild(fila);

        return;

    }


    vendedoresFiltrados.forEach(vendedor => {

        const fila = document.createElement("tr");


        // ID

        const id = document.createElement("td");

        id.textContent = vendedor.id_usuario;


        // NOMBRE

        const nombre = document.createElement("td");

        nombre.textContent = vendedor.nombre;


        // CORREO

        const correo = document.createElement("td");

        correo.textContent = vendedor.correo;


        // ROL

        const rol = document.createElement("td");

        const estadoRol = document.createElement("span");

        estadoRol.className = "estado verde";

        estadoRol.textContent = vendedor.nombre_rol;

        rol.appendChild(estadoRol);


        // ACCIONES

        const accionesCelda = document.createElement("td");

        const acciones = document.createElement("div");

        acciones.className = "inventario-acciones";


        // BOTON EDITAR

        const botonEditar = document.createElement("button");

        botonEditar.type = "button";

        botonEditar.className = "panel-btn";

        botonEditar.innerHTML = '<i class="bi bi-pencil"></i>';

        botonEditar.title = "Editar vendedor";

        botonEditar.addEventListener("click", function(){

            abrirEdicion(vendedor);

        });


        // BOTON ELIMINAR

        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.className = "panel-btn danger";

        botonEliminar.innerHTML = '<i class="bi bi-trash"></i>';

        botonEliminar.title = "Eliminar vendedor";

        botonEliminar.addEventListener("click", function(){

            eliminarVendedor(vendedor.id_usuario);

        });


        acciones.appendChild(botonEditar);

        acciones.appendChild(botonEliminar);

        accionesCelda.appendChild(acciones);


        // AGREGAR COLUMNAS

        fila.appendChild(id);

        fila.appendChild(nombre);

        fila.appendChild(correo);

        fila.appendChild(rol);

        fila.appendChild(accionesCelda);

        listaVendedores.appendChild(fila);

    });

}


// FILTRAR VENDEDORES

function filtrarVendedores(){

    const busqueda =

        buscarVendedor.value.toLowerCase().trim();

    const filtrados = vendedores.filter(vendedor => {

        return vendedor.nombre.toLowerCase().includes(busqueda) ||

               vendedor.correo.toLowerCase().includes(busqueda);

    });

    mostrarVendedores(filtrados);

}


// ABRIR FORMULARIO DE REGISTRO

function abrirRegistro(){

    formularioVendedor.reset();

    vendedorEditar = null;

    document.getElementById("id_usuario").value = "";

    document.getElementById("tituloFormulario").textContent =

        "Registrar vendedor";

    document.getElementById("rol").value = "Vendedor";

    camposContrasena.hidden = false;

    document.getElementById("contrasena").disabled = false;

    document.getElementById("confirmarContrasena").disabled = false;

    document.getElementById("contrasena").required = true;

    document.getElementById("confirmarContrasena").required = true;

    btnGuardar.textContent = "Guardar vendedor";

    seccionFormulario.hidden = false;

    document.getElementById("nombre").focus();

    seccionFormulario.scrollIntoView({

        behavior: "smooth"

    });

}


// ABRIR FORMULARIO DE EDICION

function abrirEdicion(vendedor){

    formularioVendedor.reset();

    vendedorEditar = vendedor;

    document.getElementById("id_usuario").value =

        vendedor.id_usuario;

    document.getElementById("nombre").value =

        vendedor.nombre;

    document.getElementById("correo").value =

        vendedor.correo;

    document.getElementById("rol").value = "Vendedor";

    document.getElementById("tituloFormulario").textContent =

        "Editar vendedor";

    camposContrasena.hidden = true;

    document.getElementById("contrasena").required = false;

    document.getElementById("confirmarContrasena").required = false;

    document.getElementById("contrasena").disabled = true;

    document.getElementById("confirmarContrasena").disabled = true;

    btnGuardar.textContent = "Guardar cambios";

    seccionFormulario.hidden = false;

    seccionFormulario.scrollIntoView({

        behavior: "smooth"

    });

}


// VALIDAR CONTRASEÑA

function validarContrasena(contrasena, confirmacion){

    if(contrasena.length < 8 ||
       new TextEncoder().encode(contrasena).length > 72){

        throw new Error(

            "La contraseña debe tener mínimo 8 caracteres y máximo 72 bytes"

        );

    }

    if(contrasena !== confirmacion){

        throw new Error("Las contraseñas no coinciden");

    }

}


// VALIDAR VENDEDOR

function validarVendedor(datos){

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


// GUARDAR O EDITAR VENDEDOR

async function guardarVendedor(evento){

    evento.preventDefault();

    btnGuardar.disabled = true;

    try{

        const datos = {

            nombre:
                document.getElementById("nombre").value.trim(),

            correo:
                document.getElementById("correo").value.trim()

        };

        validarVendedor(datos);

        let metodo = "POST";

        if(vendedorEditar){

            metodo = "PUT";

            datos.id_usuario = vendedorEditar.id_usuario;

        }else{

            datos.contrasena =

                document.getElementById("contrasena").value;

            datos.confirmarContrasena =

                document.getElementById("confirmarContrasena").value;

            validarContrasena(

                datos.contrasena,

                datos.confirmarContrasena

            );

        }

        const resultado = await solicitarApi(

            metodo,

            datos

        );

        alert(resultado.mensaje);

        cancelarFormulario();

        await cargarVendedores();

    }catch(error){

        alert(error.message);

    }

    btnGuardar.disabled = false;

}


// CANCELAR FORMULARIO

function cancelarFormulario(){

    formularioVendedor.reset();

    vendedorEditar = null;

    seccionFormulario.hidden = true;

}


// ELIMINAR VENDEDOR

async function eliminarVendedor(idUsuario){

    if(!confirm("¿Deseas eliminar este vendedor?")){

        return;

    }

    try{

        const datos = {

            id_usuario: idUsuario

        };

        const resultado = await solicitarApi(

            "DELETE",

            datos

        );

        alert(resultado.mensaje);

        cancelarFormulario();

        await cargarVendedores();

    }catch(error){

        alert(error.message);

    }

}


// EVENTOS

buscarVendedor.addEventListener(

    "input",

    filtrarVendedores

);


btnActualizar.addEventListener(

    "click",

    cargarVendedores

);


document.getElementById("btnNuevo").addEventListener(

    "click",

    abrirRegistro

);


document.getElementById("btnCancelar").addEventListener(

    "click",

    cancelarFormulario

);


formularioVendedor.addEventListener(

    "submit",

    guardarVendedor

);


cargarVendedores();