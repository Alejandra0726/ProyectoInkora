const listaVentas =
    document.getElementById("listaVentas");

const listaDetalle =
    document.getElementById("listaDetalle");

const buscarVenta =
    document.getElementById("buscarVenta");

const fechaInicio =
    document.getElementById("fechaInicio");

const fechaFin =
    document.getElementById("fechaFin");

const filtroMetodo =
    document.getElementById("filtroMetodo");

const mensajeVentas =
    document.getElementById("mensajeVentas");

const seccionDetalle =
    document.getElementById("seccionDetalle");

const btnActualizar =
    document.getElementById("btnActualizar");

let ventas = [];


// SOLICITAR API

async function solicitarApi(filtro = "todos", idVenta = null){

    let url =

        "../../Modelo/gestionarVentas.php?filtro=" + filtro;


    if(idVenta !== null){

        url += "&id_venta=" + encodeURIComponent(idVenta);

    }


    const opciones = {

        method: "GET",

        headers: {
            "Content-Type": "application/json"
        },

        cache: "no-store"

    };


    const respuesta = await fetch(url, opciones);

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


// FORMATEAR PRECIO

function formatearPrecio(valor){

    return Number(valor).toLocaleString("es-CO", {

        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2

    });

}


// FORMATEAR FECHA

function formatearFecha(fecha){

    if(!fecha){

        return "Sin fecha";

    }

    const partes = fecha.substring(0, 10).split("-");

    return partes[2] + "/" + partes[1] + "/" + partes[0];

}


// IDENTIFICAR CANAL DE VENTA

function obtenerVendedor(venta){

    if(venta.rol === "Usuario" || venta.rol === "Cliente"){

        return "Compra en línea";

    }

    return venta.vendedor;

}


// CARGAR VENTAS

async function cargarVentas(){

    try{

        btnActualizar.disabled = true;

        mensajeVentas.textContent = "";

        cerrarDetalle();

        const resultado = await solicitarApi("todos");

        ventas = resultado.ventas;

        cargarMetodosPago();

        filtrarVentas();

    }catch(error){

        mensajeVentas.textContent = error.message;

    }

    btnActualizar.disabled = false;

}


// MOSTRAR INDICADORES

function mostrarIndicadores(ventasFiltradas){

    let ingresos = 0;

    let facturas = 0;


    ventasFiltradas.forEach(venta => {

        ingresos += Number(venta.total);

        facturas += Number(venta.cantidad_facturas);

    });


    document.getElementById("totalIngresos").textContent =

        formatearPrecio(ingresos);


    document.getElementById("totalVentas").textContent =

        ventasFiltradas.length;


    document.getElementById("totalFacturas").textContent =

        facturas;

}


// CARGAR METODOS DE PAGO

function cargarMetodosPago(){

    const metodoSeleccionado = filtroMetodo.value;

    filtroMetodo.replaceChildren();


    const opcionTodos = document.createElement("option");

    opcionTodos.value = "todos";

    opcionTodos.textContent = "Todos los métodos";

    filtroMetodo.appendChild(opcionTodos);


    const metodos = [];


    ventas.forEach(venta => {

        if(venta.metodo_pago &&
           !metodos.includes(venta.metodo_pago)){

            metodos.push(venta.metodo_pago);

        }

    });


    metodos.forEach(metodo => {

        const opcion = document.createElement("option");

        opcion.value = metodo;

        opcion.textContent = metodo;

        filtroMetodo.appendChild(opcion);

    });


    if(metodos.includes(metodoSeleccionado)){

        filtroMetodo.value = metodoSeleccionado;

    }

}


// MOSTRAR VENTAS

function mostrarVentas(ventasFiltradas){

    listaVentas.replaceChildren();


    document.getElementById("cantidadResultados").textContent =

        "Mostrando " + ventasFiltradas.length +

        " de " + ventas.length + " ventas";


    if(ventasFiltradas.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 7;

        celda.textContent = "No se encontraron ventas";

        fila.appendChild(celda);

        listaVentas.appendChild(fila);

        return;

    }


    ventasFiltradas.forEach(venta => {

        const fila = document.createElement("tr");


        // NUMERO DE VENTA

        const id = document.createElement("td");

        id.textContent = "#" + venta.id_venta;


        // FECHA

        const fecha = document.createElement("td");

        fecha.textContent = formatearFecha(venta.fecha);


        // CLIENTE

        const cliente = document.createElement("td");

        cliente.textContent = venta.cliente;


        // VENDEDOR

        const vendedor = document.createElement("td");

        vendedor.textContent = obtenerVendedor(venta);


        // METODO DE PAGO

        const metodoPago = document.createElement("td");

        metodoPago.textContent = venta.metodo_pago;


        // TOTAL

        const total = document.createElement("td");

        total.textContent = formatearPrecio(venta.total);


        // ACCIONES

        const acciones = document.createElement("td");

        const botonDetalle = document.createElement("button");

        botonDetalle.type = "button";

        botonDetalle.className = "panel-btn";

        botonDetalle.innerHTML =

            '<i class="bi bi-eye"></i> Ver detalle';


        botonDetalle.addEventListener("click", async function(){

            botonDetalle.disabled = true;

            await consultarDetalle(venta.id_venta);

            botonDetalle.disabled = false;

        });


        acciones.appendChild(botonDetalle);


        // AGREGAR COLUMNAS

        fila.appendChild(id);

        fila.appendChild(fecha);

        fila.appendChild(cliente);

        fila.appendChild(vendedor);

        fila.appendChild(metodoPago);

        fila.appendChild(total);

        fila.appendChild(acciones);

        listaVentas.appendChild(fila);

    });

}


// FILTRAR VENTAS

function filtrarVentas(){

    mensajeVentas.textContent = "";


    const busqueda = buscarVenta.value.toLowerCase().trim();

    const inicio = fechaInicio.value;

    const fin = fechaFin.value;

    const metodo = filtroMetodo.value;


    if(inicio !== "" && fin !== "" && inicio > fin){

        mensajeVentas.textContent =

            "La fecha inicial no puede ser mayor a la fecha final";

        return;

    }


    const filtradas = ventas.filter(venta => {

        const fechaVenta = venta.fecha

            ? venta.fecha.substring(0, 10)

            : "";


        const coincideBusqueda =

            String(venta.id_venta).includes(busqueda) ||

            venta.cliente.toLowerCase().includes(busqueda) ||

            obtenerVendedor(venta).toLowerCase().includes(busqueda);


        const coincideInicio =

            inicio === "" ||

            (fechaVenta !== "" && fechaVenta >= inicio);


        const coincideFin =

            fin === "" ||

            (fechaVenta !== "" && fechaVenta <= fin);


        const coincideMetodo =

            metodo === "todos" ||

            venta.metodo_pago === metodo;


        return coincideBusqueda &&

               coincideInicio &&

               coincideFin &&

               coincideMetodo;

    });


    mostrarVentas(filtradas);

    mostrarIndicadores(filtradas);

}


// LIMPIAR FILTROS

function limpiarFiltros(){

    buscarVenta.value = "";

    fechaInicio.value = "";

    fechaFin.value = "";

    filtroMetodo.value = "todos";

    filtrarVentas();

}


// CONSULTAR DETALLE

async function consultarDetalle(idVenta){

    try{

        cerrarDetalle();

        const resultado = await solicitarApi(

            "detalle",

            idVenta

        );

        mostrarDetalle(

            resultado.venta,

            resultado.detalles,

            resultado.facturas

        );

    }catch(error){

        alert(error.message);

    }

}


// MOSTRAR DETALLE

function mostrarDetalle(venta, detalles, facturas){

    document.getElementById("detalleId").value =

        "#" + venta.id_venta;


    document.getElementById("detalleFecha").value =

        formatearFecha(venta.fecha);


    document.getElementById("detalleCliente").value =

        venta.cliente;


    document.getElementById("detalleVendedor").value =

        obtenerVendedor(venta);


    document.getElementById("detalleMetodo").value =

        venta.metodo_pago;


    document.getElementById("detalleTotal").textContent =

        formatearPrecio(venta.total);


    if(facturas.length > 0){

        document.getElementById("detalleFactura").value =

            facturas.map(factura =>

                factura.numero_factura

            ).join(", ");

    }else{

        document.getElementById("detalleFactura").value =

            "Sin factura registrada";

    }


    listaDetalle.replaceChildren();


    if(detalles.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 4;

        celda.textContent = "No hay productos registrados";

        fila.appendChild(celda);

        listaDetalle.appendChild(fila);

    }


    detalles.forEach(detalle => {

        const fila = document.createElement("tr");


        // PRODUCTO

        const producto = document.createElement("td");

        producto.textContent = detalle.producto;


        // CANTIDAD

        const cantidad = document.createElement("td");

        cantidad.textContent = detalle.cantidad;


        // PRECIO UNITARIO

        const precio = document.createElement("td");

        precio.textContent =

            formatearPrecio(detalle.precio_unitario);


        // SUBTOTAL

        const subtotal = document.createElement("td");

        subtotal.textContent =

            formatearPrecio(detalle.subtotal);


        fila.appendChild(producto);

        fila.appendChild(cantidad);

        fila.appendChild(precio);

        fila.appendChild(subtotal);

        listaDetalle.appendChild(fila);

    });


    seccionDetalle.hidden = false;


    seccionDetalle.scrollIntoView({

        behavior: "smooth"

    });

}


// CERRAR DETALLE

function cerrarDetalle(){

    seccionDetalle.hidden = true;

    listaDetalle.replaceChildren();

}


// EVENTOS

buscarVenta.addEventListener(

    "input",

    filtrarVentas

);


filtroMetodo.addEventListener(

    "change",

    filtrarVentas

);


btnActualizar.addEventListener(

    "click",

    cargarVentas

);


document.getElementById("btnFiltrar").addEventListener(

    "click",

    filtrarVentas

);


document.getElementById("btnLimpiar").addEventListener(

    "click",

    limpiarFiltros

);


document.getElementById("btnCerrarDetalle").addEventListener(

    "click",

    cerrarDetalle

);


cargarVentas();