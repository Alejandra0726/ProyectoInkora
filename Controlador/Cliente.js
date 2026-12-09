let compras = [];

let guardando = false;


async function solicitarApi(metodo, datos, archivo){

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

        "../../Modelo/" + archivo,

        opciones
    );

    const resultado = await respuesta.json();

    if(respuesta.status === 401){

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");
    }

    if(!respuesta.ok || !resultado.success){

        throw new Error(

            resultado.mensaje || "Error en la solicitud"
        );
    }

    return resultado;
}


function formatearPrecio(precio){

    return Number(precio).toLocaleString("es-CO", {

        style: "currency",

        currency: "COP",

        maximumFractionDigits: 2
    });
}


function formatearFecha(fecha){

    if(!fecha){

        return "Sin fecha";
    }

    return fecha.substring(8, 10) + "/" +

           fecha.substring(5, 7) + "/" +

           fecha.substring(0, 4);
}


function agregarCelda(fila, valor){

    const celda = document.createElement("td");

    celda.textContent = valor;

    fila.appendChild(celda);

    return celda;
}


function mostrarTablaVacia(tabla, columnas, mensaje){

    tabla.innerHTML = "";

    const fila = document.createElement("tr");

    const celda = document.createElement("td");

    celda.colSpan = columnas;

    celda.textContent = mensaje;

    fila.appendChild(celda);

    tabla.appendChild(fila);
}


// ========================================
// HISTORIAL
// ========================================

async function cargarHistorial(){

    try{

        document.getElementById("mensajeCliente").textContent = "";

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCliente.php?filtro=historial"
        );

        compras = resultado.compras;

        filtrarCompras();

    }catch(error){

        compras = [];

        mostrarTablaVacia(

            document.getElementById("listaCompras"),

            7,

            "No se pudo consultar el historial"
        );

        document.getElementById("mensajeCliente").textContent =
            error.message;
    }
}


function mostrarCompras(datos){

    const lista = document.getElementById("listaCompras");

    lista.innerHTML = "";

    if(datos.length === 0){

        mostrarTablaVacia(
            lista,
            7,
            "No se encontraron compras"
        );

        return;
    }

    datos.forEach(compra => {

        const fila = document.createElement("tr");

        agregarCelda(
            fila,
            "#" + compra.id_venta
        );

        agregarCelda(
            fila,
            formatearFecha(compra.fecha)
        );

        agregarCelda(
            fila,
            compra.unidades || 0
        );

        agregarCelda(
            fila,
            compra.nombre_metodo
        );

        agregarCelda(
            fila,
            compra.numero_factura || "Sin comprobante"
        );

        agregarCelda(
            fila,
            formatearPrecio(compra.total)
        );

        const acciones = document.createElement("td");

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "btn-azul";

        boton.textContent = "Ver detalle";

        boton.addEventListener("click", function(){

            consultarDetalle(compra.id_venta);
        });

        acciones.appendChild(boton);

        fila.appendChild(acciones);

        lista.appendChild(fila);
    });
}


function filtrarCompras(){

    const busqueda = document.getElementById(
        "buscarCompra"
    ).value.toLowerCase().trim();

    const filtradas = compras.filter(compra => {

        return String(compra.id_venta).includes(busqueda) ||

            (compra.numero_factura || "")
                .toLowerCase()
                .includes(busqueda);
    });

    mostrarCompras(filtradas);
}


async function consultarDetalle(idVenta){

    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCliente.php?filtro=detalle&id_venta=" +

            encodeURIComponent(idVenta)
        );

        const venta = resultado.venta;

        document.getElementById("detalleNumero").textContent =

            "Compra #" + venta.id_venta;

        document.getElementById("detalleFecha").textContent =

            "Fecha: " + formatearFecha(venta.fecha);

        document.getElementById("detalleFactura").textContent =

            "Comprobante: " +

            (venta.numero_factura || "Sin comprobante");

        document.getElementById("detalleTotal").textContent =

            formatearPrecio(venta.total);

        const lista = document.getElementById(
            "listaDetalleCompra"
        );

        lista.innerHTML = "";

        resultado.productos.forEach(producto => {

            const fila = document.createElement("tr");

            agregarCelda(fila, producto.nombre);

            agregarCelda(fila, producto.cantidad);

            agregarCelda(
                fila,
                formatearPrecio(producto.precio_unitario)
            );

            agregarCelda(
                fila,
                formatearPrecio(producto.subtotal)
            );

            lista.appendChild(fila);
        });

        const detalle = document.getElementById("detalleCompra");

        detalle.hidden = false;

        detalle.scrollIntoView({

            behavior: "smooth"
        });

    }catch(error){

        alert(error.message);
    }
}


// ========================================
// PERFIL
// ========================================

async function cargarPerfil(){

    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCliente.php?filtro=perfil"
        );

        const perfil = resultado.perfil;

        document.getElementById("nombre").value =
            perfil.nombre || "";

        document.getElementById("apellido").value =
            perfil.apellido || "";

        document.getElementById("correo").value =
            perfil.correo || "";

        document.getElementById("telefono").value =
            perfil.telefono || "";

        document.getElementById("documento").value =
            perfil.documento || "";

        document.getElementById("fecha_nacimiento").value =
            perfil.fecha_nacimiento || "";

        document.getElementById("direccion").value =
            perfil.direccion || "";

        document.getElementById("nombrePerfil").textContent =

            perfil.nombre + " " + (perfil.apellido || "");

        document.getElementById("correoPerfil").textContent =
            perfil.correo || "";

        document.getElementById("btnGuardarPerfil").disabled =
            false;

        document.getElementById("btnContrasena").disabled =
            false;

    }catch(error){

        document.getElementById("mensajePerfil").textContent =
            error.message;
    }
}


async function guardarPerfil(evento){

    evento.preventDefault();

    if(guardando){
        return;
    }

    guardando = true;

    const boton = document.getElementById("btnGuardarPerfil");

    boton.disabled = true;

    try{

        const datos = {

            nombre: document.getElementById("nombre")
                .value.trim(),

            apellido: document.getElementById("apellido")
                .value.trim(),

            correo: document.getElementById("correo")
                .value.trim(),

            telefono: document.getElementById("telefono")
                .value.trim(),

            direccion: document.getElementById("direccion")
                .value.trim()
        };

        if(datos.nombre === "" ||
           datos.apellido === "" ||
           datos.correo === ""){

            throw new Error(
                "Completa los campos obligatorios"
            );
        }

        const resultado = await solicitarApi(

            "PUT",

            datos,

            "gestionarCliente.php?filtro=perfil"
        );

        alert(resultado.mensaje);

        await cargarPerfil();

    }catch(error){

        document.getElementById("mensajePerfil").textContent =
            error.message;

    }finally{

        guardando = false;

        boton.disabled = false;
    }
}


async function cambiarContrasena(evento){

    evento.preventDefault();

    if(guardando){
        return;
    }

    guardando = true;

    const boton = document.getElementById("btnContrasena");

    boton.disabled = true;

    try{

        const datos = {

            actual: document.getElementById("actual").value,

            nueva: document.getElementById("nueva").value,

            confirmar: document.getElementById("confirmar").value
        };

        if(datos.nueva.length < 8){

            throw new Error(
                "La contraseña debe tener mínimo 8 caracteres"
            );
        }

        if(datos.nueva !== datos.confirmar){

            throw new Error("Las contraseñas no coinciden");
        }

        const resultado = await solicitarApi(

            "PUT",

            datos,

            "gestionarCliente.php?filtro=contrasena"
        );

        alert(resultado.mensaje);

        document.getElementById("FormContrasena").reset();

        document.getElementById(
            "mensajeContrasena"
        ).textContent = "";

    }catch(error){

        document.getElementById("mensajeContrasena").textContent =
            error.message;

    }finally{

        guardando = false;

        boton.disabled = false;
    }
}


// ========================================
// RESUMEN DEL CLIENTE
// ========================================

async function cargarResumen(){

    const mensaje = document.getElementById("mensajeCliente");

    const errores = [];

    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCliente.php?filtro=resumen"
        );

        document.getElementById("bienvenidaCliente").textContent =

            "Bienvenido, " + resultado.perfil.nombre + ".";

        document.getElementById("totalCompras").textContent =

            resultado.compras.length;

        mostrarComprasRecientes(resultado.compras);

    }catch(error){

        errores.push(error.message);
    }


    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCarrito.php"
        );

        let unidades = 0;

        resultado.productos.forEach(producto => {

            unidades += Number(producto.cantidad);
        });

        document.getElementById("unidadesCarrito").textContent =
            unidades;

    }catch(error){

        errores.push(error.message);
    }


    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarProductos.php"
        );

        const disponibles = resultado.productos.filter(producto => {

            return Number(producto.stock) > 0;
        });

        document.getElementById("productosDisponibles").textContent =
            disponibles.length;

    }catch(error){

        errores.push(error.message);
    }

    mensaje.textContent = errores.join(" | ");
}


function mostrarComprasRecientes(datos){

    const lista = document.getElementById("comprasRecientes");

    lista.innerHTML = "";

    if(datos.length === 0){

        mostrarTablaVacia(
            lista,
            4,
            "Todavía no has realizado compras"
        );

        return;
    }

    datos.slice(0, 5).forEach(compra => {

        const fila = document.createElement("tr");

        agregarCelda(
            fila,
            "#" + compra.id_venta
        );

        agregarCelda(
            fila,
            formatearFecha(compra.fecha)
        );

        agregarCelda(
            fila,
            compra.unidades || 0
        );

        agregarCelda(
            fila,
            formatearPrecio(compra.total)
        );

        lista.appendChild(fila);
    });
}


// ========================================
// CERRAR SESION
// ========================================

async function cerrarSesion(){

    if(!confirm("¿Deseas cerrar sesión?")){

        return;
    }

    try{

        await solicitarApi(

            "POST",

            null,

            "cerrarSesion.php"
        );

        window.location.href = "../Account/Login.html";

    }catch(error){

        alert(error.message);
    }
}


// ========================================
// EVENTOS
// ========================================

if(document.getElementById("listaCompras")){

    cargarHistorial();

    document.getElementById("buscarCompra")
        .addEventListener("input", filtrarCompras);

    document.getElementById("btnActualizarHistorial")
        .addEventListener("click", cargarHistorial);

    document.getElementById("btnCerrarDetalle")
        .addEventListener("click", function(){

            document.getElementById("detalleCompra").hidden =
                true;
        });
}


if(document.getElementById("FormPerfil")){

    cargarPerfil();

    document.getElementById("FormPerfil")
        .addEventListener("submit", guardarPerfil);

    document.getElementById("FormContrasena")
        .addEventListener("submit", cambiarContrasena);

    document.getElementById("btnCerrarSesion")
        .addEventListener("click", cerrarSesion);
}


if(document.getElementById("bienvenidaCliente")){

    cargarResumen();
}