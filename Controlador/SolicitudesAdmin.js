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


        // IDENTIFICADOR

        const id = document.createElement("td");

        id.textContent = solicitud.id_solicitud;


        // PROVEEDOR

        const proveedor = document.createElement("td");

        proveedor.textContent = solicitud.proveedor;


        // PRODUCTOS

        const producto = document.createElement("td");

        const decisiones = [];


        solicitud.detalles.forEach(detalle => {

            const bloque = document.createElement("div");

            bloque.style.cssText = `
                display: grid;
                gap: 6px;
                min-width: 210px;
                padding: 10px 0;
                border-bottom: 1px solid #dce4ee;
            `;


            const nombre = document.createElement("strong");

            nombre.textContent =

                detalle.nombre +

                " (" + detalle.cantidad + " unidades)";


            bloque.appendChild(nombre);


            // PERMITIR RESPONDER PRODUCTOS PENDIENTES

            if(solicitud.estado === "pendiente" &&
               detalle.estado === "pendiente"){


                const elegir = document.createElement("select");


                elegir.setAttribute(

                    "aria-label",

                    "Decisión para " + detalle.nombre

                );


                elegir.add(

                    new Option("Seleccionar decisión", "")

                );


                elegir.add(

                    new Option("Aprobar", "aprobado")

                );


                elegir.add(

                    new Option("Rechazar", "rechazado")

                );


                elegir.style.cssText = `
                    width: 100%;
                    padding: 9px;
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    background: #ffffff;
                    color: #16324f;
                `;


                decisiones.push({

                    id: detalle.id_detalle_solicitud,

                    elegir: elegir

                });


                bloque.appendChild(elegir);


            }else{


                // MOSTRAR ESTADO INDIVIDUAL DEL PRODUCTO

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


                bloque.appendChild(etiqueta);

            }


            producto.appendChild(bloque);

        });


        // CANTIDAD TOTAL

        const cantidad = document.createElement("td");

        cantidad.textContent = solicitud.cantidad;


        // FECHA

        const fecha = document.createElement("td");

        fecha.textContent = formatoFecha(solicitud.fecha);


        // OBSERVACION

        const observacion = document.createElement("td");

        observacion.textContent =

            solicitud.observacion || "Sin observación";


        // ESTADO GENERAL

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


        }else if(solicitud.estado === "parcial"){

            estado.className = "estado amarillo";

            estado.textContent = "Aprobada parcialmente";


        }else{

            estado.textContent = solicitud.estado;

        }


        estadoCelda.appendChild(estado);


        // ACCIONES

        const accionesCelda = document.createElement("td");

        const acciones = document.createElement("div");

        acciones.className = "solicitudes-acciones";


        if(solicitud.estado === "pendiente"){


            // BOTON PARA GUARDAR TODAS LAS DECISIONES

            const guardar = document.createElement("button");

            guardar.type = "button";

            guardar.className = "panel-btn aprobar";

            guardar.textContent = "Guardar decisiones";


            guardar.addEventListener("click", async () => {

                if(respondiendo){

                    return;

                }


                const detalles = decisiones.map(decision => ({

                    id_detalle_solicitud: Number(decision.id),

                    estado: decision.elegir.value

                }));


                // VERIFICAR QUE TODOS LOS PRODUCTOS
                // TENGAN UNA DECISION

                if(detalles.length !== solicitud.detalles.length ||
                   detalles.some(detalle => !detalle.estado)){

                    alert(
                        "Debes aprobar o rechazar cada producto."
                    );

                    return;

                }


                guardar.disabled = true;


                decisiones.forEach(decision => {

                    decision.elegir.disabled = true;

                });


                try{

                    await responderSolicitud(

                        solicitud.id_solicitud,

                        detalles

                    );

                }finally{

                    guardar.disabled = false;


                    decisiones.forEach(decision => {

                        decision.elegir.disabled = false;

                    });

                }

            });


            acciones.appendChild(guardar);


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


// GUARDAR DECISIONES DE LOS PRODUCTOS

async function responderSolicitud(idSolicitud, detalles){

    if(respondiendo){

        return;

    }


    if(!confirm(
        "¿Deseas registrar las decisiones de todos los productos?"
    )){

        return;

    }


    respondiendo = true;


    try{

        const resultado = await solicitarApi("PUT", {

            id_solicitud: Number(idSolicitud),

            detalles: detalles

        });


        alert(resultado.mensaje);


        await cargarSolicitudes();


    }catch(error){

        mensajeSolicitudes.textContent = error.message;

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