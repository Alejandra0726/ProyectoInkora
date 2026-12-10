const btnActualizar =
    document.getElementById("btnActualizar");

const mensajeResumen =
    document.getElementById("mensajeResumen");

const solicitudesRecientes =
    document.getElementById("solicitudesRecientes");

const alertasInventario =
    document.getElementById("alertasInventario");

const graficaVentas =
    document.getElementById("graficaVentas");


// SOLICITAR API

async function solicitarApi(archivo){

    const opciones = {

        method: "GET",

        headers: {
            "Content-Type": "application/json"
        },

        cache: "no-store"

    };

    const respuesta = await fetch(
        "../../Modelo/" + archivo,
        opciones
    );

    const resultado = await respuesta.json();

    if(respuesta.status === 401){

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");

    }

    if(respuesta.status === 403){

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


// OBTENER FECHA LOCAL

function obtenerFechaLocal(fecha){

    const anio = fecha.getFullYear();

    const mes = String(
        fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        fecha.getDate()
    ).padStart(2, "0");

    return anio + "-" + mes + "-" + dia;

}


// MOSTRAR FECHA ACTUAL

function mostrarFechaActual(){

    const fecha = new Date();

    document.getElementById("fechaActual").textContent =

        fecha.toLocaleDateString("es-CO", {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        });

}


// CARGAR RESUMEN GENERAL

async function cargarResumen(){

    btnActualizar.disabled = true;

    mensajeResumen.textContent = "";

    mostrarFechaActual();

    const errores = [];

    const consultas = [

        {
            nombre: "Perfil",
            funcion: cargarPerfil
        },

        {
            nombre: "Ventas",
            funcion: cargarVentas
        },

        {
            nombre: "Inventario",
            funcion: cargarInventario
        },

        {
            nombre: "Usuarios",
            funcion: cargarUsuarios
        },

        {
            nombre: "Proveedores",
            funcion: cargarProveedores
        },

        {
            nombre: "Vendedores",
            funcion: cargarVendedores
        },

        {
            nombre: "Solicitudes",
            funcion: cargarSolicitudes
        }

    ];

    try{

        for(const consulta of consultas){

            try{

                await consulta.funcion();

            }catch(error){

                errores.push(
                    consulta.nombre + ": " + error.message
                );

            }

        }

        if(errores.length > 0){

            mensajeResumen.textContent =
                errores.join(" | ");

        }

    }finally{

        btnActualizar.disabled = false;

    }

}


// CARGAR PERFIL DEL ADMINISTRADOR

async function cargarPerfil(){

    const resultado = await solicitarApi(
        "gestionarPerfil.php"
    );

    const perfil = resultado.perfil;

    document.getElementById("nombreAdministrador").textContent =
        perfil.nombre;

    document.getElementById("saludoAdministrador").textContent =
        "Bienvenido, " + perfil.nombre;

}


// CARGAR USUARIOS

async function cargarUsuarios(){

    document.getElementById("totalClientes").textContent = "—";

    const resultado = await solicitarApi(
        "gestionarUsuarios.php"
    );

    document.getElementById("totalClientes").textContent =
        resultado.clientes.length;

}


// CARGAR PROVEEDORES

async function cargarProveedores(){

    document.getElementById("totalProveedores").textContent = "—";

    const resultado = await solicitarApi(
        "gestionarProveedores.php"
    );

    document.getElementById("totalProveedores").textContent =
        resultado.proveedores.length;

}


// CARGAR VENDEDORES

async function cargarVendedores(){

    document.getElementById("totalVendedores").textContent = "—";

    const resultado = await solicitarApi(
        "gestionarVendedores.php"
    );

    document.getElementById("totalVendedores").textContent =
        resultado.vendedores.length;

}


// CARGAR VENTAS

async function cargarVentas(){

    document.getElementById("ingresosMes").textContent = "—";

    document.getElementById("ventasMes").textContent = "—";

    document.getElementById("totalSemana").textContent = "—";

    graficaVentas.textContent = "Consultando ventas...";

    try{

        const resultado = await solicitarApi(
            "gestionarVentas.php?filtro=todos"
        );

        const ventas = resultado.ventas;

        const mesActual = obtenerFechaLocal(
            new Date()
        ).substring(0, 7);

        const ventasDelMes = ventas.filter(venta => {

            return venta.fecha &&
                   venta.fecha.substring(0, 7) === mesActual;

        });

        let ingresos = 0;

        ventasDelMes.forEach(venta => {

            ingresos += Number(venta.total);

        });

        document.getElementById("ingresosMes").textContent =
            formatearPrecio(ingresos);

        document.getElementById("ventasMes").textContent =
            ventasDelMes.length;

        mostrarGrafica(ventas);

    }catch(error){

        graficaVentas.textContent =
            "No se pudieron consultar las ventas.";

        throw error;

    }

}


// MOSTRAR GRAFICA DE VENTAS

function mostrarGrafica(ventas){

    graficaVentas.replaceChildren();

    const dias = [];

    let totalSemana = 0;


    // CONSULTAR LOS ULTIMOS SIETE DIAS

    for(let i = 6; i >= 0; i--){

        const fecha = new Date();

        fecha.setDate(fecha.getDate() - i);

        const fechaTexto = obtenerFechaLocal(fecha);

        let totalDia = 0;

        ventas.forEach(venta => {

            if(venta.fecha &&
               venta.fecha.substring(0, 10) === fechaTexto){

                totalDia += Number(venta.total);

            }

        });

        dias.push({

            fecha: fechaTexto,

            nombre: fecha.toLocaleDateString("es-CO", {

                weekday: "short",

                day: "numeric"

            }),

            total: totalDia

        });

        totalSemana += totalDia;

    }


    // OBTENER EL VALOR MAXIMO

    const maximo = Math.max(

        ...dias.map(dia => dia.total),

        1

    );


    // CREAR LAS BARRAS

    dias.forEach(dia => {

        const columna = document.createElement("div");

        columna.className = "grafica-columna";


        const valor = document.createElement("span");

        valor.className = "grafica-valor";

        valor.textContent = formatearPrecio(dia.total);


        const contenedor = document.createElement("div");

        contenedor.className = "grafica-contenedor-barra";


        const barra = document.createElement("div");

        barra.className = "grafica-barra";

        barra.style.height =
            (dia.total / maximo * 100) + "%";

        barra.title =
            formatearFecha(dia.fecha) + ": " +
            formatearPrecio(dia.total);


        if(dia.total === 0){

            barra.classList.add("grafica-barra-vacia");

        }


        const nombreDia = document.createElement("span");

        nombreDia.className = "grafica-dia";

        nombreDia.textContent = dia.nombre;


        contenedor.appendChild(barra);

        columna.appendChild(valor);

        columna.appendChild(contenedor);

        columna.appendChild(nombreDia);

        graficaVentas.appendChild(columna);

    });


    document.getElementById("totalSemana").textContent =
        formatearPrecio(totalSemana);

}


// CARGAR INVENTARIO

async function cargarInventario(){

    document.getElementById("totalProductos").textContent = "—";

    document.getElementById("totalStockBajo").textContent = "—";

    document.getElementById("totalAgotados").textContent = "—";

    mostrarMensajeTabla(
        alertasInventario,
        5,
        "Consultando inventario..."
    );

    try{

        const resultado = await solicitarApi(
            "gestionarProductos.php?filtro=administrador"
        );

        const productos = resultado.productos;


        // TOTAL DE PRODUCTOS

        document.getElementById("totalProductos").textContent =
            productos.length;


        // PRODUCTOS CON STOCK BAJO

        const stockBajo = productos.filter(producto => {

            return Number(producto.stock) > 0 &&

                   Number(producto.stock) <=
                   Number(producto.stock_minimo);

        });


        // PRODUCTOS AGOTADOS

        const agotados = productos.filter(producto => {

            return Number(producto.stock) === 0;

        });


        document.getElementById("totalStockBajo").textContent =
            stockBajo.length;

        document.getElementById("totalAgotados").textContent =
            agotados.length;


        const alertas = [

            ...agotados,

            ...stockBajo

        ];

        mostrarAlertas(alertas);

    }catch(error){

        mostrarMensajeTabla(
            alertasInventario,
            5,
            "No se pudo consultar el inventario."
        );

        throw error;

    }

}


// MOSTRAR ALERTAS DE INVENTARIO

function mostrarAlertas(productos){

    alertasInventario.replaceChildren();

    if(productos.length === 0){

        mostrarMensajeTabla(
            alertasInventario,
            5,
            "No hay productos con alertas de inventario."
        );

        return;

    }


    // MOSTRAR MAXIMO CINCO PRODUCTOS

    productos.slice(0, 5).forEach(producto => {

        const fila = document.createElement("tr");


        const nombre = document.createElement("td");

        nombre.textContent = producto.nombre;


        const proveedor = document.createElement("td");

        proveedor.textContent =
            producto.nombre_proveedor || "Sin asignar";


        const stock = document.createElement("td");

        stock.textContent = producto.stock;


        const minimo = document.createElement("td");

        minimo.textContent = producto.stock_minimo;


        const estadoCelda = document.createElement("td");

        const estado = document.createElement("span");


        if(Number(producto.stock) === 0){

            estado.className = "estado rojo";

            estado.textContent = "Agotado";

        }else{

            estado.className = "estado amarillo";

            estado.textContent = "Stock bajo";

        }


        estadoCelda.appendChild(estado);


        fila.appendChild(nombre);

        fila.appendChild(proveedor);

        fila.appendChild(stock);

        fila.appendChild(minimo);

        fila.appendChild(estadoCelda);


        alertasInventario.appendChild(fila);

    });

}


// CARGAR SOLICITUDES

async function cargarSolicitudes(){

    document.getElementById("totalSolicitudes").textContent = "—";

    mostrarMensajeTabla(
        solicitudesRecientes,
        5,
        "Consultando solicitudes..."
    );

    try{

        const resultado = await solicitarApi(
            "gestionarSolicitudes.php"
        );

        if(resultado.rol !== "Administrador"){

            throw new Error("No tienes permisos");

        }

        const solicitudes = resultado.solicitudes;


        // CONTAR SOLICITUDES PENDIENTES

        const pendientes = solicitudes.filter(solicitud => {

            return solicitud.estado === "pendiente";

        });


        document.getElementById("totalSolicitudes").textContent =
            pendientes.length;


        mostrarSolicitudes(solicitudes);

    }catch(error){

        mostrarMensajeTabla(
            solicitudesRecientes,
            5,
            "No se pudieron consultar las solicitudes."
        );

        throw error;

    }

}


// OBTENER NOMBRE DEL PRODUCTO

function obtenerNombreProducto(solicitud){

    const producto =
        solicitud.producto || "Sin producto";

    const textoCantidad =
        " (" + Number(solicitud.cantidad) + ")";


    if(producto.endsWith(textoCantidad) &&
       !/\(\d+\),\s/.test(producto)){

        return producto.slice(
            0,
            -textoCantidad.length
        );

    }

    return producto;

}


// MOSTRAR SOLICITUDES RECIENTES

function mostrarSolicitudes(solicitudes){

    solicitudesRecientes.replaceChildren();


    if(solicitudes.length === 0){

        mostrarMensajeTabla(
            solicitudesRecientes,
            5,
            "No hay solicitudes registradas."
        );

        return;

    }


    // ORDENAR LAS CINCO SOLICITUDES MAS RECIENTES

    const recientes = [...solicitudes].sort((a, b) => {

        return Number(b.id_solicitud) -
               Number(a.id_solicitud);

    }).slice(0, 5);


    recientes.forEach(solicitud => {

        const fila = document.createElement("tr");


        const producto = document.createElement("td");

        producto.textContent =
            obtenerNombreProducto(solicitud);


        const proveedor = document.createElement("td");

        proveedor.textContent = solicitud.proveedor;


        const cantidad = document.createElement("td");

        cantidad.textContent = solicitud.cantidad;


        const fecha = document.createElement("td");

        fecha.textContent =
            formatearFecha(solicitud.fecha);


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


        fila.appendChild(producto);

        fila.appendChild(proveedor);

        fila.appendChild(cantidad);

        fila.appendChild(fecha);

        fila.appendChild(estadoCelda);


        solicitudesRecientes.appendChild(fila);

    });

}


// MOSTRAR MENSAJES EN TABLAS

function mostrarMensajeTabla(tabla, columnas, mensaje){

    tabla.replaceChildren();

    const fila = document.createElement("tr");

    const celda = document.createElement("td");

    celda.colSpan = columnas;

    celda.textContent = mensaje;

    fila.appendChild(celda);

    tabla.appendChild(fila);

}


// EVENTOS

btnActualizar.addEventListener(

    "click",

    cargarResumen

);


cargarResumen();