const listaInventario =
    document.getElementById("listaInventario");

const buscarProducto =
    document.getElementById("buscarProducto");

const filtroEstado =
    document.getElementById("filtroEstado");

const mensajeInventario =
    document.getElementById("mensajeInventario");

const btnActualizar =
    document.getElementById("btnActualizar");

let productos = [];


// SOLICITAR API

async function solicitarApi(metodo, datos, filtro = "administrador"){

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

        window.location.href = "../Account/AccesoDenegado.html";

        throw new Error("Acceso denegado");

    }

    if(!respuesta.ok || !resultado.success){

        throw new Error(
            resultado.mensaje || "Error en la solicitud"
        );

    }

    return resultado;

}


// CARGAR INVENTARIO

async function cargarInventario(){

    try{

        btnActualizar.disabled = true;

        mensajeInventario.textContent = "";

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        mostrarIndicadores();

        filtrarInventario();

    }catch(error){

        mensajeInventario.textContent = error.message;

    }

    btnActualizar.disabled = false;

}


// OBTENER ESTADO

function obtenerEstado(producto){

    if(Number(producto.stock) === 0){

        return "agotado";

    }

    if(Number(producto.stock) <= Number(producto.stock_minimo)){

        return "bajo";

    }

    return "disponible";

}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    let totalUnidades = 0;

    let stockBajo = 0;

    let agotados = 0;

    productos.forEach(producto => {

        totalUnidades += Number(producto.stock);

        const estado = obtenerEstado(producto);

        if(estado === "bajo"){

            stockBajo++;

        }

        if(estado === "agotado"){

            agotados++;

        }

    });

    document.getElementById("totalProductos").textContent =
        productos.length;

    document.getElementById("totalUnidades").textContent =
        totalUnidades;

    document.getElementById("totalStockBajo").textContent =
        stockBajo;

    document.getElementById("totalAgotados").textContent =
        agotados;

}


// MOSTRAR INVENTARIO

function mostrarInventario(productosFiltrados){

    listaInventario.replaceChildren();

    document.getElementById("cantidadResultados").textContent =

        "Mostrando " + productosFiltrados.length +

        " de " + productos.length + " productos";


    if(productosFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 8;

        celda.textContent = "No se encontraron productos";

        fila.appendChild(celda);

        listaInventario.appendChild(fila);

        return;

    }


    productosFiltrados.forEach(producto => {

        const fila = document.createElement("tr");


        // PRODUCTO E IMAGEN

        const productoCelda = document.createElement("td");

        const contenedorProducto = document.createElement("div");

        contenedorProducto.className = "inventario-producto";

        const contenedorImagen = document.createElement("div");

        contenedorImagen.className = "inventario-imagen";


        if(producto.imagen_url){

            const imagen = document.createElement("img");

            imagen.src = producto.imagen_url;

            imagen.alt = producto.nombre;

            imagen.addEventListener("error", function(){

                contenedorImagen.textContent = "Sin imagen";

            });

            contenedorImagen.appendChild(imagen);

        }else{

            contenedorImagen.textContent = "Sin imagen";

        }


        const informacion = document.createElement("div");

        informacion.className = "inventario-producto-info";

        const nombre = document.createElement("strong");

        nombre.textContent = producto.nombre;

        const id = document.createElement("small");

        id.textContent = "ID: " + producto.id_producto;

        informacion.appendChild(nombre);

        informacion.appendChild(id);

        contenedorProducto.appendChild(contenedorImagen);

        contenedorProducto.appendChild(informacion);

        productoCelda.appendChild(contenedorProducto);


        // CATEGORIA

        const categoria = document.createElement("td");

        categoria.textContent = producto.nombre_categoria;


        // PROVEEDOR

        const proveedor = document.createElement("td");

        proveedor.textContent =
            producto.nombre_proveedor ?? "Sin asignar";


        // PRECIO

        const precio = document.createElement("td");

        precio.textContent = "$ " +

            Number(producto.precio_venta).toLocaleString("es-CO");


        // STOCK ACTUAL

        const stockCelda = document.createElement("td");

        const campoStock = document.createElement("input");

        campoStock.type = "number";

        campoStock.min = "0";

        campoStock.max = "2147483647";

        campoStock.step = "1";

        campoStock.value = producto.stock;

        campoStock.className = "stock-input";

        campoStock.disabled = true;

        campoStock.setAttribute("aria-label", "Stock actual");

        stockCelda.appendChild(campoStock);


        // STOCK MINIMO

        const stockMinimoCelda = document.createElement("td");

        const campoStockMinimo = document.createElement("input");

        campoStockMinimo.type = "number";

        campoStockMinimo.min = "0";

        campoStockMinimo.max = "2147483647";

        campoStockMinimo.step = "1";

        campoStockMinimo.value = producto.stock_minimo;

        campoStockMinimo.className = "stock-input";

        campoStockMinimo.disabled = true;

        campoStockMinimo.setAttribute("aria-label", "Stock mínimo");

        stockMinimoCelda.appendChild(campoStockMinimo);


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

        const accionesCelda = document.createElement("td");

        const acciones = document.createElement("div");

        acciones.className = "inventario-acciones";


        // BOTON EDITAR

        const botonEditar = document.createElement("button");

        botonEditar.type = "button";

        botonEditar.className = "panel-btn";

        botonEditar.innerHTML = '<i class="bi bi-pencil"></i>';

        botonEditar.title = "Editar existencias";


        // BOTON GUARDAR

        const botonGuardar = document.createElement("button");

        botonGuardar.type = "button";

        botonGuardar.className = "panel-btn";

        botonGuardar.innerHTML = '<i class="bi bi-check-lg"></i>';

        botonGuardar.title = "Guardar cambios";

        botonGuardar.hidden = true;


        // BOTON CANCELAR

        const botonCancelar = document.createElement("button");

        botonCancelar.type = "button";

        botonCancelar.className = "panel-btn secondary";

        botonCancelar.innerHTML = '<i class="bi bi-x-lg"></i>';

        botonCancelar.title = "Cancelar";

        botonCancelar.hidden = true;


        // BOTON ELIMINAR

        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.className = "panel-btn danger";

        botonEliminar.innerHTML = '<i class="bi bi-trash"></i>';

        botonEliminar.title = "Eliminar producto";


        // EVENTO EDITAR

        botonEditar.addEventListener("click", function(){

            campoStock.disabled = false;

            campoStockMinimo.disabled = false;

            botonEditar.hidden = true;

            botonEliminar.hidden = true;

            botonGuardar.hidden = false;

            botonCancelar.hidden = false;

            campoStock.focus();

        });


        // EVENTO GUARDAR

        botonGuardar.addEventListener("click", async function(){

            const datos = {

                id_producto: producto.id_producto,

                stock: campoStock.value,

                stock_minimo: campoStockMinimo.value

            };

            botonGuardar.disabled = true;

            botonCancelar.disabled = true;

            campoStock.disabled = true;

            campoStockMinimo.disabled = true;


            const guardado = await actualizarStock(datos);


            if(guardado){

                producto.stock = Number(datos.stock);

                producto.stock_minimo = Number(datos.stock_minimo);

                filtrarInventario();

                mostrarIndicadores();

            }else{

                botonGuardar.disabled = false;

                botonCancelar.disabled = false;

                campoStock.disabled = false;

                campoStockMinimo.disabled = false;

            }

        });


        // EVENTO CANCELAR

        botonCancelar.addEventListener("click", function(){

            campoStock.value = producto.stock;

            campoStockMinimo.value = producto.stock_minimo;

            campoStock.disabled = true;

            campoStockMinimo.disabled = true;

            botonEditar.hidden = false;

            botonEliminar.hidden = false;

            botonGuardar.hidden = true;

            botonCancelar.hidden = true;

        });


        // EVENTO ELIMINAR

        botonEliminar.addEventListener("click", async function(){

            botonEliminar.disabled = true;

            await eliminarProducto(producto.id_producto);

            botonEliminar.disabled = false;

        });


        acciones.appendChild(botonEditar);

        acciones.appendChild(botonEliminar);

        acciones.appendChild(botonGuardar);

        acciones.appendChild(botonCancelar);

        accionesCelda.appendChild(acciones);


        // AGREGAR COLUMNAS

        fila.appendChild(productoCelda);

        fila.appendChild(categoria);

        fila.appendChild(proveedor);

        fila.appendChild(precio);

        fila.appendChild(stockCelda);

        fila.appendChild(stockMinimoCelda);

        fila.appendChild(estadoCelda);

        fila.appendChild(accionesCelda);

        listaInventario.appendChild(fila);

    });

}


// FILTRAR INVENTARIO

function filtrarInventario(){

    const busqueda = buscarProducto.value.toLowerCase().trim();

    const estadoSeleccionado = filtroEstado.value;


    const filtrados = productos.filter(producto => {

        const proveedor = producto.nombre_proveedor ?? "";

        const categoria = producto.nombre_categoria ?? "";


        const coincideBusqueda =

            producto.nombre.toLowerCase().includes(busqueda) ||

            categoria.toLowerCase().includes(busqueda) ||

            proveedor.toLowerCase().includes(busqueda);


        const coincideEstado =

            estadoSeleccionado === "todos" ||

            obtenerEstado(producto) === estadoSeleccionado;


        return coincideBusqueda && coincideEstado;

    });


    mostrarInventario(filtrados);

}


// VALIDAR STOCK

function validarStock(stock){

    if(stock === "" ||
       !Number.isInteger(Number(stock)) ||
       Number(stock) < 0 ||
       Number(stock) > 2147483647){

        throw new Error("Ingrese una cantidad válida de stock");

    }

}


// ACTUALIZAR STOCK

async function actualizarStock(datos){

    try{

        validarStock(datos.stock);

        validarStock(datos.stock_minimo);


        const resultado = await solicitarApi(

            "PUT",

            datos,

            "inventario"

        );


        alert(resultado.mensaje);

        return true;

    }catch(error){

        alert(error.message);

        return false;

    }

}


// ELIMINAR PRODUCTO

async function eliminarProducto(idProducto){

    if(!confirm("¿Deseas eliminar este producto del inventario?")){

        return;

    }

    try{

        const datos = {

            id_producto: idProducto

        };

        const resultado = await solicitarApi(

            "DELETE",

            datos,

            "administrador"

        );

        alert(resultado.mensaje);

        await cargarInventario();

    }catch(error){

        alert(error.message);

    }

}


// EVENTOS

buscarProducto.addEventListener(

    "input",

    filtrarInventario

);

filtroEstado.addEventListener(

    "change",

    filtrarInventario

);

btnActualizar.addEventListener(

    "click",

    cargarInventario

);

cargarInventario();