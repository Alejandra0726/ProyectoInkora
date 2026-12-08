const listaSolicitudes =
    document.getElementById("listaSolicitudes");

const buscarSolicitud =
    document.getElementById("buscarSolicitud");

const filtroEstado =
    document.getElementById("filtroEstado");

const mensajeSolicitudes =
    document.getElementById("mensajeSolicitudes");

const btnActualizar =
    document.getElementById("btnActualizar");

let solicitudes = [];

let respondiendo = false;


// SOLICITAR API

async function solicitarApi(metodo, datos){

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

        "../../Modelo/gestionarSolicitudes.php",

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

        throw new Error("Acceso denegado");

    }


    if(!respuesta.ok || !resultado.success){

        throw new Error(
            resultado.mensaje || "Error en la solicitud"
        );

    }


    return resultado;

}


// CARGAR SOLICITUDES

async function cargarSolicitudes(){

    try{

        btnActualizar.disabled = true;

        mensajeSolicitudes.textContent = "";


        const resultado = await solicitarApi("GET");


        if(resultado.rol !== "Administrador"){

            window.location.href =
                "../Account/AccesoDenegado.html";

            return;

        }


        solicitudes = resultado.solicitudes;


        mostrarIndicadores();

        filtrarSolicitudes();

    }catch(error){

        mensajeSolicitudes.textContent = error.message;

    }finally{

        btnActualizar.disabled = false;

    }

}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    let pendientes = 0;

    let aprobadas = 0;

    let rechazadas = 0;


    solicitudes.forEach(solicitud => {

        if(solicitud.estado === "pendiente"){

            pendientes++;

        }else if(solicitud.estado === "aprobado"){

            aprobadas++;

        }else if(solicitud.estado === "rechazado"){

            rechazadas++;

        }

    });


    document.getElementById("totalPendientes").textContent =

        pendientes;


    document.getElementById("totalAprobadas").textContent =

        aprobadas;


    document.getElementById("totalRechazadas").textContent =

        rechazadas;

}


// FORMATO DE FECHA

function formatoFecha(fecha){

    if(!fecha){

        return "Sin registrar";

    }


    return fecha.substring(8, 10) + "/" +

           fecha.substring(5, 7) + "/" +

           fecha.substring(0, 4);

}


// MOSTRAR NOMBRE DEL PRODUCTO

function obtenerNombreProducto(solicitud){

    const producto = solicitud.producto || "Sin producto";

    const cantidad = Number(solicitud.cantidad);

    const textoCantidad = " (" + cantidad + ")";


    if(producto.endsWith(textoCantidad) &&
       !/\(\d+\),\s/.test(producto)){

        return producto.slice(
            0,
            -textoCantidad.length
        );

    }


    return producto;

}


// MOSTRAR SOLICITUDES

function mostrarSolicitudes(solicitudesFiltradas){

    listaSolicitudes.replaceChildren();


    document.getElementById("cantidadResultados").textContent =

        "Mostrando " + solicitudesFiltradas.length +

        " de " + solicitudes.length + " solicitudes";


    if(solicitudesFiltradas.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 8;

        celda.textContent = "No se encontraron solicitudes";

        fila.appendChild(celda);

        listaSolicitudes.appendChild(fila);

        return;

    }


    solicitudesFiltradas.forEach(solicitud => {

        const fila = document.createElement("tr");


        // ID

        const id = document.createElement("td");

        id.textContent = solicitud.id_solicitud;


        // PROVEEDOR

        const proveedor = document.createElement("td");

        proveedor.textContent = solicitud.proveedor;


        // PRODUCTO

        const producto = document.createElement("td");

        producto.textContent =

            obtenerNombreProducto(solicitud);


        // CANTIDAD

        const cantidad = document.createElement("td");

        cantidad.textContent = solicitud.cantidad;


        // FECHA

        const fecha = document.createElement("td");

        fecha.textContent = formatoFecha(solicitud.fecha);


        // OBSERVACION

        const observacion = document.createElement("td");

        observacion.textContent =

            solicitud.observacion || "Sin observación";


        // ESTADO

        const estadoCelda = document.createElement("td");

        const estado = document.createElement("span");


        if(solicitud.estado === "pendiente"){

            estado.className = "estado amarillo";

            estado.textContent = "Pendiente";


        }else if(solicitud.estado === "aprobado"){

            estado.className = "estado verde";

            estado.textContent = "Aprobada";


        }else if(solicitud.estado === "rechazado"){

            estado.className = "estado rojo";

            estado.textContent = "Rechazada";


        }else{

            estado.textContent = solicitud.estado;

        }


        estadoCelda.appendChild(estado);


        // ACCIONES

        const accionesCelda = document.createElement("td");

        const acciones = document.createElement("div");

        acciones.className = "solicitudes-acciones";


        if(solicitud.estado === "pendiente"){


            // BOTON APROBAR

            const botonAprobar = document.createElement("button");

            botonAprobar.type = "button";

            botonAprobar.className = "panel-btn aprobar";

            botonAprobar.innerHTML =
                '<i class="bi bi-check-lg"></i>';

            botonAprobar.title = "Aprobar solicitud";

            botonAprobar.setAttribute(
                "aria-label",
                "Aprobar solicitud"
            );


            // BOTON RECHAZAR

            const botonRechazar = document.createElement("button");

            botonRechazar.type = "button";

            botonRechazar.className = "panel-btn danger";

            botonRechazar.innerHTML =
                '<i class="bi bi-x-lg"></i>';

            botonRechazar.title = "Rechazar solicitud";

            botonRechazar.setAttribute(
                "aria-label",
                "Rechazar solicitud"
            );


            // EVENTO APROBAR

            botonAprobar.addEventListener("click", async function(){

                botonAprobar.disabled = true;

                botonRechazar.disabled = true;


                await responderSolicitud(

                    solicitud.id_solicitud,

                    "aprobado"

                );


                botonAprobar.disabled = false;

                botonRechazar.disabled = false;

            });


            // EVENTO RECHAZAR

            botonRechazar.addEventListener("click", async function(){

                botonAprobar.disabled = true;

                botonRechazar.disabled = true;


                await responderSolicitud(

                    solicitud.id_solicitud,

                    "rechazado"

                );


                botonAprobar.disabled = false;

                botonRechazar.disabled = false;

            });


            acciones.appendChild(botonAprobar);

            acciones.appendChild(botonRechazar);


        }else{

            const respondida = document.createElement("span");

            respondida.className = "solicitud-respondida";

            respondida.textContent = "Respondida";

            acciones.appendChild(respondida);

        }


        accionesCelda.appendChild(acciones);


        // AGREGAR COLUMNAS

        fila.appendChild(id);

        fila.appendChild(proveedor);

        fila.appendChild(producto);

        fila.appendChild(cantidad);

        fila.appendChild(fecha);

        fila.appendChild(observacion);

        fila.appendChild(estadoCelda);

        fila.appendChild(accionesCelda);


        listaSolicitudes.appendChild(fila);

    });

}


// FILTRAR SOLICITUDES

function filtrarSolicitudes(){

    const busqueda =

        buscarSolicitud.value.toLowerCase().trim();


    const estadoSeleccionado = filtroEstado.value;


    const filtradas = solicitudes.filter(solicitud => {

        const producto = solicitud.producto || "";

        const proveedor = solicitud.proveedor || "";


        const coincideBusqueda =

            producto.toLowerCase().includes(busqueda) ||

            proveedor.toLowerCase().includes(busqueda);


        const coincideEstado =

            estadoSeleccionado === "todos" ||

            solicitud.estado === estadoSeleccionado;


        return coincideBusqueda && coincideEstado;

    });


    mostrarSolicitudes(filtradas);

}


// APROBAR O RECHAZAR SOLICITUD

async function responderSolicitud(idSolicitud, estado){

    if(respondiendo){

        return;

    }


    let mensaje;


    if(estado === "aprobado"){

        mensaje = "¿Deseas aprobar esta solicitud de reposición?";

    }else{

        mensaje = "¿Deseas rechazar esta solicitud de reposición?";

    }


    if(!confirm(mensaje)){

        return;

    }


    respondiendo = true;


    try{

        const datos = {

            id_solicitud: idSolicitud,

            estado: estado

        };


        const resultado = await solicitarApi(

            "PUT",

            datos

        );


        alert(resultado.mensaje);


        await cargarSolicitudes();


    }catch(error){

        alert(error.message);

    }finally{

        respondiendo = false;

    }

}


// EVENTOS

buscarSolicitud.addEventListener(

    "input",

    filtrarSolicitudes

);


filtroEstado.addEventListener(

    "change",

    filtrarSolicitudes

);


btnActualizar.addEventListener(

    "click",

    cargarSolicitudes

);


cargarSolicitudes();