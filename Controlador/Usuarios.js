const listaUsuarios =
    document.getElementById("listaUsuarios");

const buscarUsuario =
    document.getElementById("buscarUsuario");

const mensajeUsuarios =
    document.getElementById("mensajeUsuarios");

const detalleUsuario =
    document.getElementById("detalleUsuario");

const btnActualizar =
    document.getElementById("btnActualizar");

const btnCerrarDetalle =
    document.getElementById("btnCerrarDetalle");

let usuarios = [];


// SOLICITAR API

async function solicitarApi(metodo){

    const opciones = {

        method: metodo,

        headers: {

            "Content-Type": "application/json"

        }

    };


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


// CARGAR USUARIOS

async function cargarUsuarios(){

    try{

        btnActualizar.disabled = true;

        mensajeUsuarios.textContent = "";

        cerrarDetalle();


        const resultado = await solicitarApi("GET");


        usuarios = resultado.clientes;


        mostrarIndicadores();


        filtrarUsuarios();

    }catch(error){

        mensajeUsuarios.textContent = error.message;

    }


    btnActualizar.disabled = false;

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


        // ID DEL USUARIO

        const id = document.createElement("td");

        id.textContent = usuario.id_usuario;


        // NOMBRE COMPLETO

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


        // BOTON CONSULTAR

        const botonConsultar = document.createElement("button");

        botonConsultar.type = "button";

        botonConsultar.className = "panel-btn";

        botonConsultar.textContent = "Consultar";

        botonConsultar.title = "Consultar información";


        botonConsultar.addEventListener("click", function(){

            mostrarDetalle(usuario);

        });


        acciones.appendChild(botonConsultar);


        // AGREGAR COLUMNAS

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

               (usuario.correo || "").toLowerCase().includes(busqueda);

    });


    mostrarUsuarios(filtrados);

}


// MOSTRAR DETALLE

function mostrarDetalle(usuario){

    document.getElementById("detalleNombre").value =

        usuario.nombre;


    document.getElementById("detalleApellido").value =

        usuario.apellido || "Sin registrar";


    document.getElementById("detalleTipoDocumento").value =

        usuario.tipo_documento || "Sin registrar";


    document.getElementById("detalleDocumento").value =

        usuario.documento;


    document.getElementById("detalleCorreo").value =

        usuario.correo;


    document.getElementById("detalleTelefono").value =

        usuario.telefono || "Sin registrar";


    document.getElementById("detalleDireccion").value =

        usuario.direccion || "Sin registrar";


    document.getElementById("detalleFechaNacimiento").value =

        usuario.fecha_nacimiento || "Sin registrar";


    document.getElementById("detalleRol").value =

        "Cliente";


    detalleUsuario.hidden = false;


    detalleUsuario.scrollIntoView({

        behavior: "smooth"

    });

}


// CERRAR DETALLE

function cerrarDetalle(){

    detalleUsuario.hidden = true;

}


// EVENTOS

buscarUsuario.addEventListener(

    "input",

    filtrarUsuarios

);


btnActualizar.addEventListener(

    "click",

    cargarUsuarios

);


btnCerrarDetalle.addEventListener(

    "click",

    cerrarDetalle

);


cargarUsuarios();