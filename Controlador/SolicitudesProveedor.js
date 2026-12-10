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

async function solicitarApi(metodo){

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        },

        cache: "no-store"

    };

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

        if(resultado.rol !== "Proveedor"){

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

    let parciales = 0;


    solicitudes.forEach(solicitud => {

        if(solicitud.estado === "pendiente"){

            pendientes++;

        }else if(solicitud.estado === "aprobado"){

            aprobadas++;

        }else if(solicitud.estado === "rechazado"){

            rechazadas++;

        }else if(solicitud.estado === "parcial"){

            parciales++;

        }

    });


    document.getElementById("totalSolicitudes").textContent =
        solicitudes.length;

    document.getElementById("totalPendientes").textContent =
        pendientes;

    document.getElementById("totalAprobadas").textContent =
        aprobadas;

    document.getElementById("totalRechazadas").textContent =
        rechazadas;


    const totalParciales =
        document.getElementById("totalParciales");

    if(totalParciales){

        totalParciales.textContent = parciales;

    }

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

        celda.colSpan = 7;

        celda.textContent = "No se encontraron solicitudes";

        fila.appendChild(celda);

        listaSolicitudes.appendChild(fila);

        return;

    }


    solicitudesFiltradas.forEach(solicitud => {

        const fila = document.createElement("tr");


        // IDENTIFICADOR

        const id = document.createElement("td");

        id.textContent = solicitud.id_solicitud;


        // FECHA DE SOLICITUD

        const fecha = document.createElement("td");

        fecha.textContent = formatoFecha(solicitud.fecha);


        // MOSTRAR PRODUCTOS Y ESTADOS INDIVIDUALES

        const producto = document.createElement("td");


        for(const detalle of solicitud.detalles){

            const bloque = document.createElement("div");

            bloque.style.cssText = `
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 8px;
                padding: 6px 0;
            `;


            const nombre = document.createElement("span");

            nombre.textContent = detalle.nombre +

                " (" + detalle.cantidad + " unidades)";


            const etiqueta = document.createElement("span");


            if(detalle.estado === "aprobado"){

                etiqueta.className = "estado verde";

                etiqueta.textContent = "Aprobado";

            }else if(detalle.estado === "rechazado"){

                etiqueta.className = "estado rojo";

                etiqueta.textContent = "Rechazado";

            }else{

                etiqueta.className = "estado amarillo";

                etiqueta.textContent = "Pendiente";

            }


            bloque.appendChild(nombre);

            bloque.appendChild(etiqueta);

            producto.appendChild(bloque);

        }


        // CANTIDAD TOTAL

        const cantidad = document.createElement("td");

        cantidad.textContent = solicitud.cantidad;


        // OBSERVACION

        const observacion = document.createElement("td");

        observacion.textContent =
            solicitud.observacion || "Sin observación";


        // ESTADO GENERAL

        const estadoCelda = document.createElement("td");

        const estado = document.createElement("span");


        // RESPUESTA DEL ADMINISTRADOR

        const respuesta = document.createElement("td");


        if(solicitud.estado === "pendiente"){

            estado.className = "estado amarillo";

            estado.textContent = "Pendiente";

            respuesta.textContent = "Sin respuesta";


        }else if(solicitud.estado === "aprobado"){

            estado.className = "estado verde";

            estado.textContent = "Aprobada";

            respuesta.textContent =
                "Aprobada el " +
                formatoFecha(solicitud.fecha_aprobacion);


        }else if(solicitud.estado === "rechazado"){

            estado.className = "estado rojo";

            estado.textContent = "Rechazada";

            respuesta.textContent =
                "Rechazada el " +
                formatoFecha(solicitud.fecha_aprobacion);


        }else if(solicitud.estado === "parcial"){

            estado.className = "estado amarillo";

            estado.textContent = "Aprobada parcialmente";

            respuesta.textContent =
                "Respondida el " +
                formatoFecha(solicitud.fecha_aprobacion);


        }else{

            estado.textContent = solicitud.estado;

            respuesta.textContent = "Sin información";

        }


        estadoCelda.appendChild(estado);


        // AGREGAR COLUMNAS

        fila.appendChild(id);

        fila.appendChild(fecha);

        fila.appendChild(producto);

        fila.appendChild(cantidad);

        fila.appendChild(observacion);

        fila.appendChild(estadoCelda);

        fila.appendChild(respuesta);


        listaSolicitudes.appendChild(fila);

    });

}


// FILTRAR SOLICITUDES

function filtrarSolicitudes(){

    const busqueda =
        buscarSolicitud.value.toLowerCase().trim();

    const estado = filtroEstado.value;


    const filtradas = solicitudes.filter(solicitud => {

        const producto = solicitud.producto || "";

        const coincideBusqueda =

            producto.toLowerCase().includes(busqueda);


        const coincideEstado =

            estado === "todos" ||

            solicitud.estado === estado;


        return coincideBusqueda && coincideEstado;

    });


    mostrarSolicitudes(filtradas);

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