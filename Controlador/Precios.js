const listaPrecios =
    document.getElementById("listaPrecios");

const buscarProducto =
    document.getElementById("buscarProducto");

const formularioPrecios =
    document.getElementById("FormPrecios");

const seccionFormulario =
    document.getElementById("seccionFormulario");

const btnGuardar =
    document.getElementById("btnGuardar");

const btnCancelar =
    document.getElementById("btnCancelar");

const mensajePrecios =
    document.getElementById("mensajePrecios");

let productos = [];


// SOLICITAR API

async function solicitarApi(metodo, datos, filtro = "misProductos"){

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

        "../../Modelo/gestionarProductos.php?filtro=" + filtro,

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


// CARGAR PRECIOS

async function cargarPrecios(){

    try{

        mensajePrecios.textContent = "";

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        filtrarProductos();

    }catch(error){

        mensajePrecios.textContent = error.message;

    }

}


// FORMATO DE PRECIOS

function formatoPrecio(precio){

    if(precio === null || precio === undefined){

        return "Sin registrar";

    }

    return "$ " + Number(precio).toLocaleString("es-CO");

}


// MOSTRAR PRECIOS

function mostrarPrecios(productosFiltrados){

    listaPrecios.replaceChildren();


    if(productosFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 6;

        celda.textContent = "No se encontraron productos";

        fila.appendChild(celda);

        listaPrecios.appendChild(fila);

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


        // NOMBRE

        const nombre = document.createElement("td");

        nombre.textContent = producto.nombre;


        // PRECIO DE COMPRA

        const compra = document.createElement("td");

        compra.textContent = formatoPrecio(
            producto.precio_compra
        );


        // PRECIO DE VENTA

        const venta = document.createElement("td");

        venta.textContent = formatoPrecio(
            producto.precio_venta
        );


        // FECHA DE ACTUALIZACION

        const fecha = document.createElement("td");


        if(producto.fecha_actualizacion){

            const fechaRegistro =
                producto.fecha_actualizacion.substring(0, 10);

            fecha.textContent =
                fechaRegistro.substring(8, 10) + "/" +
                fechaRegistro.substring(5, 7) + "/" +
                fechaRegistro.substring(0, 4);

        }else{

            fecha.textContent = "Sin registrar";

        }


        // ACCIONES

        const acciones = document.createElement("td");

        const botonActualizar = document.createElement("button");

        botonActualizar.type = "button";

        botonActualizar.className = "panel-btn";

        botonActualizar.innerHTML =
            '<i class="bi bi-pencil"></i> Actualizar';


        botonActualizar.addEventListener("click", function(){

            abrirEdicion(producto);

        });

        acciones.appendChild(botonActualizar);


        // AGREGAR COLUMNAS

        fila.appendChild(imagenCelda);

        fila.appendChild(nombre);

        fila.appendChild(compra);

        fila.appendChild(venta);

        fila.appendChild(fecha);

        fila.appendChild(acciones);

        listaPrecios.appendChild(fila);

    });

}


// FILTRAR PRODUCTOS

function filtrarProductos(){

    const busqueda =
        buscarProducto.value.toLowerCase().trim();


    const filtrados = productos.filter(producto => {

        return producto.nombre.toLowerCase().includes(busqueda);

    });


    mostrarPrecios(filtrados);

}


// ABRIR FORMULARIO DE EDICION

function abrirEdicion(producto){

    document.getElementById("id_producto").value =
        producto.id_producto;


    document.getElementById("productoSeleccionado").textContent =
        producto.nombre;


    document.getElementById("compraActual").value =
        formatoPrecio(producto.precio_compra);


    document.getElementById("ventaActual").value =
        formatoPrecio(producto.precio_venta);


    document.getElementById("precio_compra").value =
        producto.precio_compra ?? "";


    document.getElementById("precio_venta").value =
        producto.precio_venta;


    seccionFormulario.hidden = false;


    document.getElementById("precio_compra").focus();

}


// VALIDAR PRECIO

function validarPrecio(precio){

    if(precio === "" ||
       Number(precio) < 0 ||
       Number(precio) > 99999999.99 ||
       !/^\d+(\.\d{1,2})?$/.test(precio)){

        throw new Error("Ingrese un precio válido");

    }

}


// ACTUALIZAR PRECIOS

async function actualizarPrecios(evento){

    evento.preventDefault();

    btnGuardar.disabled = true;

    btnCancelar.disabled = true;


    try{

        const datos = {

            id_producto:
                document.getElementById("id_producto").value,

            precio_compra:
                document.getElementById("precio_compra").value,

            precio_venta:
                document.getElementById("precio_venta").value

        };


        validarPrecio(datos.precio_compra);

        validarPrecio(datos.precio_venta);


        const resultado = await solicitarApi(

            "PUT",

            datos,

            "precios"

        );


        alert(resultado.mensaje);

        cancelarEdicion();

        await cargarPrecios();


    }catch(error){

        alert(error.message);

    }


    btnGuardar.disabled = false;

    btnCancelar.disabled = false;

}


// CANCELAR EDICION

function cancelarEdicion(){

    formularioPrecios.reset();

    seccionFormulario.hidden = true;

}


// EVENTOS

buscarProducto.addEventListener(

    "input",

    filtrarProductos

);


formularioPrecios.addEventListener(

    "submit",

    actualizarPrecios

);


btnCancelar.addEventListener(

    "click",

    cancelarEdicion

);


cargarPrecios();