const listaSolicitudes =
    document.getElementById("listaSolicitudes");

const buscarSolicitud =
    document.getElementById("buscarSolicitud");

const filtroEstado =
    document.getElementById("filtroEstado");

const mensajeSolicitudes =
    document.getElementById("mensajeSolicitudes");

let solicitudes = [];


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

        throw new Error(resultado.mensaje);

    }

    return resultado;

}


// CARGAR SOLICITUDES

async function cargarSolicitudes(){

    try{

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


// MOSTRAR SOLICITUDES

function mostrarSolicitudes(solicitudesFiltradas){

    listaSolicitudes.replaceChildren();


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


        const id = document.createElement("td");

        id.textContent = solicitud.id_solicitud;


        const proveedor = document.createElement("td");

        proveedor.textContent = solicitud.proveedor;


        const producto = document.createElement("td");

        producto.textContent = solicitud.producto;


        const cantidad = document.createElement("td");

        cantidad.textContent = solicitud.cantidad;


        const fecha = document.createElement("td");

        fecha.textContent = formatoFecha(solicitud.fecha);


        const observacion = document.createElement("td");

        observacion.textContent =
            solicitud.observacion || "Sin observación";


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

        const acciones = document.createElement("td");


        if(solicitud.estado === "pendiente"){

            const botonAprobar = document.createElement("button");

            botonAprobar.type = "button";

            botonAprobar.className = "panel-btn";

            botonAprobar.innerHTML =
                '<i class="bi bi-check-lg"></i>';

            botonAprobar.title = "Aprobar solicitud";


            botonAprobar.addEventListener("click", function(){

                responderSolicitud(

                    solicitud.id_solicitud,

                    "aprobado"

                );

            });


            const botonRechazar =
                document.createElement("button");

            botonRechazar.type = "button";

            botonRechazar.className = "panel-btn danger";

            botonRechazar.innerHTML =
                '<i class="bi bi-x-lg"></i>';

            botonRechazar.title = "Rechazar solicitud";


            botonRechazar.addEventListener("click", function(){

                responderSolicitud(

                    solicitud.id_solicitud,

                    "rechazado"

                );

            });


            acciones.appendChild(botonAprobar);

            acciones.appendChild(botonRechazar);

        }else{

            acciones.textContent = "Respondida";

        }


        fila.appendChild(id);
        fila.appendChild(proveedor);
        fila.appendChild(producto);
        fila.appendChild(cantidad);
        fila.appendChild(fecha);
        fila.appendChild(observacion);
        fila.appendChild(estadoCelda);
        fila.appendChild(acciones);


        listaSolicitudes.appendChild(fila);

    });

}


// FILTRAR SOLICITUDES

function filtrarSolicitudes(){

    const busqueda =
        buscarSolicitud.value.toLowerCase().trim();

    const estado = filtroEstado.value;


    const filtradas = solicitudes.filter(solicitud => {

        const coincideBusqueda =

            solicitud.producto.toLowerCase().includes(busqueda) ||

            solicitud.proveedor.toLowerCase().includes(busqueda);


        const coincideEstado =

            estado === "todos" ||
            solicitud.estado === estado;


        return coincideBusqueda && coincideEstado;

    });


    mostrarSolicitudes(filtradas);

}


// APROBAR O RECHAZAR

async function responderSolicitud(idSolicitud, estado){

    let mensaje;


    if(estado === "aprobado"){

        mensaje = "¿Deseas aprobar esta solicitud?";

    }else{

        mensaje = "¿Deseas rechazar esta solicitud?";

    }


    if(!confirm(mensaje)){

        return;

    }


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


cargarSolicitudes();