const listaProductos =
    document.getElementById("listaProductos");

const formularioProducto =
    document.getElementById("FormProductoProveedor");

const buscarProducto =
    document.getElementById("buscarProducto");

const campoStockMinimo =
    document.getElementById("stock_minimo");

const btnGuardar =
    document.getElementById("btnGuardar");

let productos = [];

let productoEditar = null;

const STOCK_MINIMO = 10;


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


// MOSTRAR NOMBRE DEL PROVEEDOR

function mostrarNombreProveedor(nombre){

    const nombreProveedor =
        document.getElementById("nombreProveedor");

    const proveedor =
        document.getElementById("proveedor");

    const marcaProveedor =
        document.getElementById("marcaProveedor");

    if(nombreProveedor){

        nombreProveedor.textContent = nombre;

    }

    if(proveedor){

        proveedor.value = nombre;

    }

    if(marcaProveedor){

        marcaProveedor.textContent = nombre;

    }

}


// BLOQUEAR STOCK MINIMO

function bloquearStockMinimo(valor = STOCK_MINIMO){

    if(campoStockMinimo){

        campoStockMinimo.value = valor;

        campoStockMinimo.readOnly = true;

        campoStockMinimo.disabled = true;

    }

}


// CARGAR PRODUCTOS

async function cargarProductos(){

    try{

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        mostrarNombreProveedor(resultado.proveedor);

        filtrarProductos();

    }catch(error){

        alert(error.message);

    }

}


// FORMATO DE PRECIO

function formatoPrecio(precio){

    return "$ " + Number(precio).toLocaleString("es-CO");

}


// MOSTRAR PRODUCTOS

function mostrarProductos(productosFiltrados){

    listaProductos.replaceChildren();

    if(productosFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 8;

        celda.textContent = "No se encontraron productos";

        fila.appendChild(celda);

        listaProductos.appendChild(fila);

        return;

    }

    productosFiltrados.forEach(producto => {

        const fila = document.createElement("tr");


        // ID

        const id = document.createElement("td");

        id.textContent = producto.id_producto;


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


        // CATEGORIA

        const categoria = document.createElement("td");

        categoria.textContent = producto.nombre_categoria;


        // PRECIO

        const precio = document.createElement("td");

        precio.textContent = formatoPrecio(

            producto.precio_venta

        );


        // STOCK

        const stock = document.createElement("td");

        stock.textContent = producto.stock;


        // ESTADO

        const estadoCelda = document.createElement("td");

        const estado = document.createElement("span");

        if(Number(producto.stock) === 0){

            estado.className = "estado rojo";

            estado.textContent = "Agotado";

        }else if(Number(producto.stock) <=
                 Number(producto.stock_minimo)){

            estado.className = "estado amarillo";

            estado.textContent = "Stock bajo";

        }else{

            estado.className = "estado verde";

            estado.textContent = "Disponible";

        }

        estadoCelda.appendChild(estado);


        // ACCIONES

        const acciones = document.createElement("td");


        const botonEditar = document.createElement("button");

        botonEditar.type = "button";

        botonEditar.className = "panel-btn";

        botonEditar.title = "Editar producto";

        botonEditar.innerHTML =
            '<i class="bi bi-pencil"></i>';

        botonEditar.addEventListener("click", function(){

            abrirEdicion(producto);

        });


        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.className = "panel-btn danger";

        botonEliminar.title = "Eliminar producto";

        botonEliminar.innerHTML =
            '<i class="bi bi-trash"></i>';

        botonEliminar.addEventListener("click", function(){

            eliminarProducto(producto.id_producto);

        });

        acciones.appendChild(botonEditar);

        acciones.appendChild(botonEliminar);


        // AGREGAR COLUMNAS

        fila.appendChild(id);

        fila.appendChild(imagenCelda);

        fila.appendChild(nombre);

        fila.appendChild(categoria);

        fila.appendChild(precio);

        fila.appendChild(stock);

        fila.appendChild(estadoCelda);

        fila.appendChild(acciones);

        listaProductos.appendChild(fila);

    });

}


// FILTRAR PRODUCTOS

function filtrarProductos(){

    const busqueda = buscarProducto
        ? buscarProducto.value.toLowerCase().trim()
        : "";

    const filtrados = productos.filter(producto => {

        return producto.nombre.toLowerCase().includes(busqueda) ||

               (producto.nombre_categoria || "")
               .toLowerCase().includes(busqueda);

    });

    mostrarProductos(filtrados);

}


// CARGAR CATEGORIAS

async function cargarCategorias(){

    const resultado = await solicitarApi(

        "GET",

        null,

        "categorias"

    );

    const selectorCategoria =
        document.getElementById("id_categoria");

    selectorCategoria.innerHTML =

        '<option value="">Selecciona una categoría</option>';

    resultado.categorias.forEach(categoria => {

        const opcion = document.createElement("option");

        opcion.value = categoria.id_categoria;

        opcion.textContent = categoria.nombre_categoria;

        selectorCategoria.appendChild(opcion);

    });

}


// ABRIR EDICION

function abrirEdicion(producto){

    sessionStorage.setItem(

        "productoProveedorEditar",

        JSON.stringify(producto)

    );

    window.location.href = "CrearProducto.html?editar=1";

}


// CARGAR PRODUCTO PARA EDITAR

function cargarEdicion(producto){

    productoEditar = producto;

    document.getElementById("tituloProducto").textContent =
        "Editar producto";

    document.getElementById("nombre").value =
        producto.nombre;

    document.getElementById("descripcion").value =
        producto.descripcion || "";

    document.getElementById("precio_compra").value =
        producto.precio_compra ?? "";

    document.getElementById("precio_venta").value =
        producto.precio_venta;

    document.getElementById("stock").value =
        producto.stock;

    document.getElementById("id_categoria").value =
        producto.id_categoria;

    document.getElementById("imagen_url").value =
        producto.imagen_url || "";


    // CONSERVAR EL STOCK MINIMO EXISTENTE

    bloquearStockMinimo(producto.stock_minimo);


    btnGuardar.innerHTML =
        '<i class="bi bi-check-circle"></i> Guardar cambios';

}


// PREPARAR FORMULARIO

async function prepararFormulario(){

    btnGuardar.disabled = true;

    bloquearStockMinimo();

    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "proveedor"

        );

        mostrarNombreProveedor(

            resultado.proveedor.nombre

        );

        await cargarCategorias();

        const parametros = new URLSearchParams(

            window.location.search

        );

        if(parametros.get("editar") === "1"){

            const datos = sessionStorage.getItem(

                "productoProveedorEditar"

            );

            if(!datos){

                alert("No se encontró el producto seleccionado");

                window.location.href = "Productos.html";

                return;

            }

            const seleccionado = JSON.parse(datos);

            const respuesta = await solicitarApi("GET");

            const productoActual = respuesta.productos.find(

                producto =>

                    Number(producto.id_producto) ===
                    Number(seleccionado.id_producto)

            );

            if(!productoActual){

                alert("El producto no pertenece a tu catálogo");

                window.location.href = "Productos.html";

                return;

            }

            cargarEdicion(productoActual);

        }else{

            sessionStorage.removeItem(

                "productoProveedorEditar"

            );

            productoEditar = null;

            bloquearStockMinimo(10);

        }

        btnGuardar.disabled = false;

    }catch(error){

        alert(error.message);

    }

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


// VALIDAR PRODUCTO

function validarProducto(datos){

    if(datos.nombre === "" ||
       datos.nombre.length > 100){

        throw new Error("Ingrese un nombre válido");

    }

    if(datos.descripcion.length > 255){

        throw new Error("La descripción es demasiado larga");

    }

    if(datos.id_categoria === ""){

        throw new Error("Seleccione una categoría");

    }

    validarPrecio(datos.precio_compra);

    validarPrecio(datos.precio_venta);

    if(datos.stock === "" ||
       !Number.isInteger(Number(datos.stock)) ||
       Number(datos.stock) < 0 ||
       Number(datos.stock) > 2147483647){

        throw new Error("Ingrese una cantidad de stock válida");

    }

    if(datos.imagen_url !== "" &&
       !/^https?:\/\//i.test(datos.imagen_url)){

        throw new Error("Ingrese una URL de imagen válida");

    }

}


// GUARDAR PRODUCTO

async function guardarProducto(evento){

    evento.preventDefault();

    btnGuardar.disabled = true;

    try{

        const datos = {

            nombre:
                document.getElementById("nombre").value.trim(),

            descripcion:
                document.getElementById("descripcion").value.trim(),

            precio_compra:
                document.getElementById("precio_compra").value,

            precio_venta:
                document.getElementById("precio_venta").value,

            stock:
                document.getElementById("stock").value,

            id_categoria:
                document.getElementById("id_categoria").value,

            imagen_url:
                document.getElementById("imagen_url").value.trim()

        };


        // STOCK MINIMO CONTROLADO POR EL SISTEMA

        if(productoEditar){

            datos.stock_minimo =

                Number(productoEditar.stock_minimo);

        }else{

            datos.stock_minimo = STOCK_MINIMO;

        }


        validarProducto(datos);

        let metodo = "POST";

        if(productoEditar){

            metodo = "PUT";

            datos.id_producto = productoEditar.id_producto;

        }

        const resultado = await solicitarApi(

            metodo,

            datos

        );

        alert(resultado.mensaje);

        sessionStorage.removeItem(

            "productoProveedorEditar"

        );

        window.location.href = "Productos.html";

    }catch(error){

        alert(error.message);

        btnGuardar.disabled = false;

    }

}


// ELIMINAR PRODUCTO

async function eliminarProducto(idProducto){

    if(!confirm("¿Deseas eliminar este producto?")){

        return;

    }

    try{

        const datos = {

            id_producto: idProducto

        };

        const resultado = await solicitarApi(

            "DELETE",

            datos

        );

        alert(resultado.mensaje);

        await cargarProductos();

    }catch(error){

        alert(error.message);

    }

}


// EVENTOS

if(buscarProducto){

    buscarProducto.addEventListener(

        "input",

        filtrarProductos

    );

}


if(listaProductos){

    cargarProductos();

}


if(formularioProducto){

    bloquearStockMinimo();

    formularioProducto.addEventListener(

        "submit",

        guardarProducto

    );

    prepararFormulario();

}