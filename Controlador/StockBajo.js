const listaStock =
    document.getElementById("listaStock");

const buscarProducto =
    document.getElementById("buscarProducto");

const filtroEstado =
    document.getElementById("filtroEstado");

const mensajeStock =
    document.getElementById("mensajeStock");

const btnActualizar =
    document.getElementById("btnActualizar");

let productos = [];


// SOLICITAR API

async function solicitarApi(metodo){

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        }

    };

    const respuesta = await fetch(

        "../../Modelo/gestionarProductos.php?filtro=misProductos",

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


// CARGAR PRODUCTOS

async function cargarStock(){

    try{

        btnActualizar.disabled = true;

        mensajeStock.textContent = "";

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        mostrarIndicadores();

        filtrarProductos();

    }catch(error){

        mensajeStock.textContent = error.message;

    }

    btnActualizar.disabled = false;

}


// OBTENER ESTADO DEL PRODUCTO

function obtenerEstado(producto){

    const stock = Number(producto.stock);

    const stockMinimo = Number(producto.stock_minimo);


    if(stock === 0){

        return "agotado";

    }


    if(stock <= stockMinimo){

        return "bajo";

    }


    return "disponible";

}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    let disponibles = 0;

    let stockBajo = 0;

    let agotados = 0;


    productos.forEach(producto => {

        const estado = obtenerEstado(producto);


        if(estado === "disponible"){

            disponibles++;

        }else if(estado === "bajo"){

            stockBajo++;

        }else if(estado === "agotado"){

            agotados++;

        }

    });


    document.getElementById("totalProductos").textContent =

        productos.length;


    document.getElementById("totalDisponibles").textContent =

        disponibles;


    document.getElementById("totalStockBajo").textContent =

        stockBajo;


    document.getElementById("totalAgotados").textContent =

        agotados;


    if(productos.length === 0){

        mensajeStock.textContent =

            "Todavía no tienes productos registrados.";

    }else if(stockBajo > 0 || agotados > 0){

        mensajeStock.textContent =

            "Tienes " + (stockBajo + agotados) +

            " productos que necesitan reposición.";

    }else{

        mensajeStock.textContent =

            "Todos tus productos cuentan con existencias suficientes.";

    }

}


// MOSTRAR PRODUCTOS

function mostrarProductos(productosFiltrados){

    listaStock.replaceChildren();


    document.getElementById("cantidadResultados").textContent =

        "Mostrando " + productosFiltrados.length +

        " de " + productos.length + " productos";


    if(productosFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 6;


        if(filtroEstado.value === "atencion"){

            celda.textContent =

                "No se encontraron productos que necesiten reposición.";

        }else{

            celda.textContent =

                "No se encontraron productos.";

        }


        fila.appendChild(celda);

        listaStock.appendChild(fila);

        return;

    }


    productosFiltrados.forEach(producto => {

        const fila = document.createElement("tr");


        // IMAGEN

        const imagenCelda = document.createElement("td");


        if(producto.imagen_url){

            const imagen = document.createElement("img");

            imagen.src = producto.imagen_url;

            imagen.alt = producto.nombre;

            imagen.className = "producto-img";


            imagen.addEventListener("error", function(){

                imagenCelda.textContent = "Sin imagen";

            });

            imagenCelda.appendChild(imagen);

        }else{

            imagenCelda.textContent = "Sin imagen";

        }


        // NOMBRE DEL PRODUCTO

        const nombre = document.createElement("td");

        nombre.textContent = producto.nombre;


        // STOCK ACTUAL

        const stock = document.createElement("td");

        stock.textContent = producto.stock;


        // STOCK MINIMO

        const stockMinimo = document.createElement("td");

        stockMinimo.textContent = producto.stock_minimo;


        // ESTADO

        const estadoCelda = document.createElement("td");

        const estado = document.createElement("span");

        const estadoProducto = obtenerEstado(producto);


        if(estadoProducto === "agotado"){

            estado.className = "estado rojo";

            estado.textContent = "Agotado";

        }else if(estadoProducto === "bajo"){

            estado.className = "estado amarillo";

            estado.textContent = "Stock bajo";

        }else{

            estado.className = "estado verde";

            estado.textContent = "Disponible";

        }

        estadoCelda.appendChild(estado);


        // ACCIONES

        const acciones = document.createElement("td");


        if(estadoProducto === "bajo" ||
           estadoProducto === "agotado"){

            const botonSolicitud =
                document.createElement("button");

            botonSolicitud.type = "button";

            botonSolicitud.className = "panel-btn";

            botonSolicitud.textContent = "Solicitar reposición";


            botonSolicitud.addEventListener("click", function(){

                solicitarReposicion(producto);

            });

            acciones.appendChild(botonSolicitud);

        }else{

            acciones.textContent = "No requiere reposición";

        }


        // AGREGAR COLUMNAS

        fila.appendChild(imagenCelda);

        fila.appendChild(nombre);

        fila.appendChild(stock);

        fila.appendChild(stockMinimo);

        fila.appendChild(estadoCelda);

        fila.appendChild(acciones);


        listaStock.appendChild(fila);

    });

}


// FILTRAR PRODUCTOS

function filtrarProductos(){

    const busqueda =
        buscarProducto.value.toLowerCase().trim();

    const estadoSeleccionado = filtroEstado.value;


    const filtrados = productos.filter(producto => {

        const estado = obtenerEstado(producto);


        const coincideBusqueda =

            producto.nombre.toLowerCase().includes(busqueda);


        let coincideEstado = false;


        if(estadoSeleccionado === "todos"){

            coincideEstado = true;

        }else if(estadoSeleccionado === "atencion"){

            coincideEstado =

                estado === "bajo" || estado === "agotado";

        }else{

            coincideEstado = estado === estadoSeleccionado;

        }


        return coincideBusqueda && coincideEstado;

    });


    mostrarProductos(filtrados);

}


// SOLICITAR REPOSICION

function solicitarReposicion(producto){

    sessionStorage.setItem(

        "productoReposicion",

        JSON.stringify(producto)

    );

    window.location.href = "NuevaSolicitud.html";

}


// EVENTOS

buscarProducto.addEventListener(

    "input",

    filtrarProductos

);


filtroEstado.addEventListener(

    "change",

    filtrarProductos

);


btnActualizar.addEventListener(

    "click",

    cargarStock

);


cargarStock();