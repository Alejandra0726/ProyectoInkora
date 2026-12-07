const listaProductos =
    document.getElementById("listaProductos");

const formularioProducto =
    document.getElementById("FormProductoProveedor");

const buscarProducto =
    document.getElementById("buscarProducto");

let productos = [];

let productoEditar = null;


async function solicitarApi(metodo, datos, filtro = "misProductos") {

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        }

    };

    if (datos) {

        opciones.body = JSON.stringify(datos);

    }

    const respuesta = await fetch(

        "../../Modelo/gestionarProductos.php?filtro=" + filtro,

        opciones

    );

    const resultado = await respuesta.json();

    if (respuesta.status === 401) {

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");

    }

    if (!respuesta.ok || !resultado.success) {

        throw new Error(
            resultado.mensaje || "Error en la solicitud"
        );

    }

    return resultado;

}


function mostrarNombreProveedor(nombre) {

    document.getElementById("nombreProveedor").textContent =
        nombre;

    const campoProveedor = document.getElementById("proveedor");

    if (campoProveedor) {

        campoProveedor.value = nombre;

    }

    const logoProveedor = document.querySelector(
        ".kores-company-logo"
    );

    if (logoProveedor) {

        logoProveedor.textContent = nombre;

    }

}


async function cargarProductos() {

    try {

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        mostrarNombreProveedor(resultado.proveedor);

        mostrarProductos(productos);

    } catch (error) {

        alert(error.message);

    }

}


function mostrarProductos(productosFiltrados) {

    listaProductos.replaceChildren();

    if (productosFiltrados.length === 0) {

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 8;

        celda.textContent = "No tienes productos registrados";

        fila.appendChild(celda);

        listaProductos.appendChild(fila);

        return;

    }


    productosFiltrados.forEach(producto => {

        const fila = document.createElement("tr");


        const id = document.createElement("td");

        id.textContent = producto.id_producto;


        const imagenCelda = document.createElement("td");

        if (producto.imagen_url) {

            const imagen = document.createElement("img");

            imagen.src = producto.imagen_url;

            imagen.alt = producto.nombre;

            imagen.className = "producto-img";

            imagen.addEventListener("error", function () {

                imagenCelda.textContent = "Sin imagen";

            });

            imagenCelda.appendChild(imagen);

        } else {

            imagenCelda.textContent = "Sin imagen";

        }


        const nombre = document.createElement("td");

        nombre.textContent = producto.nombre;


        const categoria = document.createElement("td");

        categoria.textContent = producto.nombre_categoria;


        const precio = document.createElement("td");

        precio.textContent = "$ " +
            Number(producto.precio_venta).toLocaleString("es-CO");


        const stock = document.createElement("td");

        stock.textContent = producto.stock;


        const estadoCelda = document.createElement("td");

        const estado = document.createElement("span");

        if (Number(producto.stock) === 0) {

            estado.className = "estado rojo";

            estado.textContent = "Agotado";

        } else if (Number(producto.stock) <= Number(producto.stock_minimo)) {

            estado.className = "estado amarillo";

            estado.textContent = "Stock bajo";

        } else {

            estado.className = "estado verde";

            estado.textContent = "Disponible";

        }

        estadoCelda.appendChild(estado);


        const acciones = document.createElement("td");


        const botonEditar = document.createElement("button");

        botonEditar.type = "button";

        botonEditar.className = "panel-btn";

        botonEditar.innerHTML = '<i class="bi bi-pencil"></i>';

        botonEditar.title = "Editar producto";

        botonEditar.addEventListener("click", function () {

            abrirEdicion(producto);

        });


        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.className = "panel-btn danger";

        botonEliminar.innerHTML = '<i class="bi bi-trash"></i>';

        botonEliminar.title = "Eliminar producto";

        botonEliminar.addEventListener("click", function () {

            eliminarProducto(producto.id_producto);

        });


        acciones.appendChild(botonEditar);

        acciones.appendChild(botonEliminar);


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


function filtrarProductos() {

    const busqueda = buscarProducto.value.toLowerCase().trim();

    const filtrados = productos.filter(producto => {

        return producto.nombre.toLowerCase().includes(busqueda) ||

            producto.nombre_categoria.toLowerCase().includes(busqueda);

    });

    mostrarProductos(filtrados);

}


async function cargarCategorias() {

    const resultado = await solicitarApi(
        "GET",
        null,
        "categorias"
    );

    const selector = document.getElementById("id_categoria");

    selector.replaceChildren();

    const opcionInicial = document.createElement("option");

    opcionInicial.value = "";

    opcionInicial.textContent = "Selecciona una categoría";

    selector.appendChild(opcionInicial);


    resultado.categorias.forEach(categoria => {

        const opcion = document.createElement("option");

        opcion.value = categoria.id_categoria;

        opcion.textContent = categoria.nombre_categoria;

        selector.appendChild(opcion);

    });

}


function abrirEdicion(producto) {

    sessionStorage.setItem(

        "productoProveedorEditar",

        JSON.stringify(producto)

    );

    window.location.href = "CrearProducto.html?editar=1";

}


function cargarEdicion() {

    const datos = sessionStorage.getItem(
        "productoProveedorEditar"
    );

    if (!datos) {

        throw new Error("No se ha seleccionado un producto");

    }

    productoEditar = JSON.parse(datos);


    document.getElementById("tituloProducto").textContent =
        "Editar producto";

    document.getElementById("btnGuardar").textContent =
        "Guardar cambios";

    document.getElementById("nombre").value =
        productoEditar.nombre;

    document.getElementById("descripcion").value =
        productoEditar.descripcion ?? "";

    document.getElementById("precio_venta").value =
        productoEditar.precio_venta;

    document.getElementById("precio_compra").value =
        productoEditar.precio_compra ?? "";

    document.getElementById("stock").value =
        productoEditar.stock;

    document.getElementById("stock_minimo").value =
        productoEditar.stock_minimo;

    document.getElementById("id_categoria").value =
        productoEditar.id_categoria;

    document.getElementById("imagen_url").value =
        productoEditar.imagen_url ?? "";

}


async function prepararFormulario() {

    const botonGuardar = document.getElementById("btnGuardar");

    botonGuardar.disabled = true;

    try {

        const resultado = await solicitarApi(
            "GET",
            null,
            "proveedor"
        );

        mostrarNombreProveedor(resultado.proveedor.nombre);

        await cargarCategorias();

        if (window.location.search === "?editar=1") {

            cargarEdicion();

        } else {

            sessionStorage.removeItem("productoProveedorEditar");

        }

        botonGuardar.disabled = false;

    } catch (error) {

        alert(error.message);

    }

}


function validarPrecio(precio) {

    if (precio === "" ||
        Number(precio) < 0 ||
        Number(precio) > 99999999.99 ||
        !/^\d+(\.\d{1,2})?$/.test(precio)) {

        throw new Error("Ingrese un precio válido");

    }

}


function validarStock(stock) {

    if (stock === "" ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0 ||
        Number(stock) > 2147483647) {

        throw new Error("Ingrese una cantidad válida");

    }

}


async function guardarProducto(evento) {

    evento.preventDefault();

    const botonGuardar = document.getElementById("btnGuardar");

    botonGuardar.disabled = true;


    try {

        const datos = {

            nombre: document.getElementById("nombre").value.trim(),

            descripcion: document.getElementById("descripcion").value.trim(),

            precio_venta: document.getElementById("precio_venta").value,

            precio_compra: document.getElementById("precio_compra").value,

            stock: document.getElementById("stock").value,

            stock_minimo: document.getElementById("stock_minimo").value,

            id_categoria: document.getElementById("id_categoria").value,

            imagen_url: document.getElementById("imagen_url").value.trim()

        };


        if (datos.nombre === "" ||
            datos.nombre.length > 100) {

            throw new Error("Ingrese un nombre válido");

        }

        if (datos.descripcion.length > 255) {

            throw new Error("Descripción demasiado larga");

        }

        validarPrecio(datos.precio_venta);

        validarPrecio(datos.precio_compra);

        validarStock(datos.stock);

        validarStock(datos.stock_minimo);

        if (datos.id_categoria === "") {

            throw new Error("Seleccione una categoría");

        }

        if (datos.imagen_url.length > 500) {

            throw new Error("URL demasiado larga");

        }


        let resultado;

        if (productoEditar) {

            datos.id_producto = productoEditar.id_producto;

            resultado = await solicitarApi("PUT", datos);

        } else {

            resultado = await solicitarApi("POST", datos);

        }

        sessionStorage.removeItem("productoProveedorEditar");

        alert(resultado.mensaje);

        window.location.href = "Productos.html";

    } catch (error) {

        alert(error.message);

        botonGuardar.disabled = false;

    }

}


async function eliminarProducto(idProducto) {

    if (!confirm("¿Está seguro de eliminar este producto?")) {

        return;

    }

    try {

        const resultado = await solicitarApi("DELETE", {

            id_producto: idProducto

        });

        alert(resultado.mensaje);

        await cargarProductos();

    } catch (error) {

        alert(error.message);

    }

}


if (listaProductos) {

    cargarProductos();

}


if (buscarProducto) {

    buscarProducto.addEventListener("input", filtrarProductos);

}


if (formularioProducto) {

    formularioProducto.addEventListener(

        "submit",

        guardarProducto

    );

    prepararFormulario();

}