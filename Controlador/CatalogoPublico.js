const listaProductosPublicos = document.getElementById("listaProductos");
const listaCategoriasPublicas = document.getElementById("listaCategorias");

const buscarProducto = document.getElementById("buscarProducto");
const filtroCategoria = document.getElementById("filtroCategoria");
const ordenProductos = document.getElementById("ordenProductos");

const mensajeProductos = document.getElementById("mensajeProductos");
const mensajeCategorias = document.getElementById("mensajeCategorias");
const cantidadProductos = document.getElementById("cantidadProductos");

let productosPublicos = [];

const formatoPrecio = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
});


function normalizarTexto(texto) {

    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

}


function crearElemento(etiqueta, clase, texto) {

    const elemento = document.createElement(etiqueta);

    if (clase) {
        elemento.className = clase;
    }

    if (texto !== undefined) {
        elemento.textContent = texto;
    }

    return elemento;

}


function obtenerRutaImagen(ruta) {

    if (!ruta) {
        return null;
    }

    try {

        const baseProyecto = new URL("../../", window.location.href);

        const url = new URL(
            String(ruta).trim().replace(/\\/g, "/"),
            baseProyecto
        );

        if (url.protocol === "http:" || url.protocol === "https:") {
            return url.href;
        }

    } catch (error) {
        return null;
    }

    return null;

}


function crearImagenProducto(producto) {

    const contenedor = crearElemento("div", "producto-imagen");

    const imagen = obtenerRutaImagen(producto.imagen_url);

    if (imagen) {

        const img = document.createElement("img");

        img.src = imagen;
        img.alt = producto.nombre || "Producto INKORA";
        img.loading = "lazy";

        img.addEventListener("error", function () {

            contenedor.replaceChildren();

            const icono = crearElemento(
                "i",
                "bi bi-image"
            );

            const texto = crearElemento(
                "span",
                "",
                "Imagen no disponible"
            );

            contenedor.append(icono, texto);

        });

        contenedor.appendChild(img);

    } else {

        const icono = crearElemento("i", "bi bi-image");

        const texto = crearElemento(
            "span",
            "",
            "Imagen no disponible"
        );

        contenedor.append(icono, texto);

    }

    return contenedor;

}


async function cargarProductosPublicos() {

    try {

        const respuesta = await fetch(
            "../../Modelo/gestionarProductos.php",
            {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                },
                cache: "no-store"
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {

            throw new Error(
                resultado.mensaje || "No se pudieron consultar los productos."
            );

        }

        if (!Array.isArray(resultado.productos)) {
            throw new Error("La respuesta de productos no es válida.");
        }

        productosPublicos = resultado.productos;

        cargarFiltroCategorias();

        mostrarProductosPublicos();

        mostrarCategoriasPublicas();

        if (typeof iniciarCarrusel === "function") {

            iniciarCarrusel([]);

        }



    } catch (error) {

        console.error(error);

        if (mensajeProductos) {

            mensajeProductos.hidden = false;

            mensajeProductos.textContent =
                "No fue posible cargar los productos. Intenta nuevamente.";

        }

        if (mensajeCategorias) {

            mensajeCategorias.hidden = false;

            mensajeCategorias.textContent =
                "No fue posible consultar las categorías.";

        }

    }

}


function cargarFiltroCategorias() {

    if (!filtroCategoria) {
        return;
    }

    const categorias = [...new Set(

        productosPublicos
            .map(producto => producto.nombre_categoria)
            .filter(Boolean)

    )].sort((a, b) => a.localeCompare(b, "es"));

    filtroCategoria.replaceChildren(
        new Option("Todas las categorías", "")
    );

    categorias.forEach(categoria => {

        filtroCategoria.add(
            new Option(categoria, categoria)
        );

    });

    const parametros = new URLSearchParams(window.location.search);

    const categoriaSeleccionada = parametros.get("categoria");

    if (categorias.includes(categoriaSeleccionada)) {

        filtroCategoria.value = categoriaSeleccionada;

    }

}


function crearTarjetaProducto(producto) {

    const tarjeta = crearElemento("article", "producto-card");

    const imagen = crearImagenProducto(producto);

    const contenido = crearElemento("div", "producto-contenido");

    const categoria = crearElemento(
        "span",
        "producto-categoria",
        producto.nombre_categoria || "Sin categoría"
    );

    const nombre = crearElemento(
        "h3",
        "producto-nombre",
        producto.nombre || "Producto"
    );

    const descripcion = crearElemento(
        "p",
        "producto-descripcion",
        producto.descripcion || ""
    );

    const valor = Number(producto.precio_venta);

    const precioValido =
        producto.precio_venta !== null &&
        producto.precio_venta !== "" &&
        Number.isFinite(valor) &&
        valor >= 0;

    const precio = crearElemento(
        "strong",
        "producto-precio",
        precioValido
            ? formatoPrecio.format(valor)
            : "Precio no disponible"
    );

    const disponible = Number(producto.stock) > 0;

    const estado = crearElemento(
        "span",
        disponible ? "stock-disponible" : "stock-agotado",
        disponible ? "Disponible" : "Agotado"
    );

    const acciones = crearElemento("div", "producto-acciones");

    if (disponible && precioValido) {

        const boton = crearElemento("a", "btn-principal");

        boton.href = "../Account/Login.html";

        const icono = crearElemento(
            "i",
            "bi bi-bag"
        );

        boton.append(
            icono,
            document.createTextNode(" Comprar")
        );

        acciones.appendChild(boton);

    } else {

        const boton = crearElemento(
            "button",
            "btn-agotado",
            disponible ? "No disponible para compra" : "Producto agotado"
        );

        boton.type = "button";
        boton.disabled = true;

        acciones.appendChild(boton);

    }

    contenido.append(
        categoria,
        nombre,
        descripcion,
        precio,
        estado,
        acciones
    );

    tarjeta.append(imagen, contenido);

    return tarjeta;

}


function mostrarProductosPublicos() {

    if (!listaProductosPublicos) {
        return;
    }

    let filtrados = [...productosPublicos];

    const textoBusqueda = normalizarTexto(
        buscarProducto?.value
    );

    const categoriaSeleccionada = filtroCategoria?.value || "";

    if (textoBusqueda) {

        filtrados = filtrados.filter(producto => {

            const texto = normalizarTexto(

                `${producto.nombre ?? ""} 
                 ${producto.descripcion ?? ""} 
                 ${producto.nombre_categoria ?? ""}`

            );

            return texto.includes(textoBusqueda);

        });

    }

    if (categoriaSeleccionada) {

        filtrados = filtrados.filter(producto =>

            producto.nombre_categoria === categoriaSeleccionada

        );

    }

    switch (ordenProductos?.value) {

        case "menor":

            filtrados.sort((a, b) =>

                Number(a.precio_venta) - Number(b.precio_venta)

            );

            break;

        case "mayor":

            filtrados.sort((a, b) =>

                Number(b.precio_venta) - Number(a.precio_venta)

            );

            break;

        case "nombre":

            filtrados.sort((a, b) =>

                String(a.nombre ?? "").localeCompare(
                    String(b.nombre ?? ""),
                    "es"
                )

            );

            break;

    }

    if (cantidadProductos) {

        cantidadProductos.textContent =
            `${filtrados.length} productos encontrados`;

    }

    const limite = Number(listaProductosPublicos.dataset.limite);

    if (limite > 0) {

        filtrados = filtrados.slice(0, limite);

    }

    listaProductosPublicos.replaceChildren();

    if (filtrados.length === 0) {

        if (mensajeProductos) {

            mensajeProductos.hidden = false;

            mensajeProductos.textContent =
                "No se encontraron productos.";

        }

        return;

    }

    if (mensajeProductos) {
        mensajeProductos.hidden = true;
    }

    filtrados.forEach(producto => {

        listaProductosPublicos.appendChild(
            crearTarjetaProducto(producto)
        );

    });

}


function imagenCategoria(nombre) {

    const categoria = normalizarTexto(nombre);

    if (
        categoria.includes("escolar") ||
        categoria.includes("cuaderno")
    ) {

        return "../../Assets/img/categoria-escolar.webp";

    }

    if (
        categoria.includes("oficina") ||
        categoria.includes("archivo")
    ) {

        return "../../Assets/img/categoria-oficina.webp";

    }

    if (
        categoria.includes("regalo") ||
        categoria.includes("detalle")
    ) {

        return "../../Assets/img/categoria-regalos.webp";

    }

    return null;

}


function mostrarCategoriasPublicas() {

    if (!listaCategoriasPublicas) {
        return;
    }

    const categorias = new Map();

    productosPublicos.forEach(producto => {

        const nombre = producto.nombre_categoria;

        if (!nombre) {
            return;
        }

        categorias.set(
            nombre,
            (categorias.get(nombre) || 0) + 1
        );

    });

    listaCategoriasPublicas.replaceChildren();

    if (categorias.size === 0) {

        if (mensajeCategorias) {

            mensajeCategorias.textContent =
                "No hay categorías con productos registrados.";

            mensajeCategorias.hidden = false;

        }

        return;

    }

    if (mensajeCategorias) {
        mensajeCategorias.hidden = true;
    }

    categorias.forEach((cantidad, nombre) => {

        const tarjeta = crearElemento("a", "categoria");

        tarjeta.href =
            `Productos.html?categoria=${encodeURIComponent(nombre)}`;

        const rutaImagen = imagenCategoria(nombre);

        const fondo = crearElemento("div", "categoria-fondo");

        const iconoFondo = crearElemento(
            "i",
            "bi bi-grid"
        );

        fondo.appendChild(iconoFondo);

        tarjeta.appendChild(fondo);

        if (rutaImagen) {

            const imagen = document.createElement("img");

            imagen.src = rutaImagen;
            imagen.alt = nombre;
            imagen.loading = "lazy";

            imagen.addEventListener("error", function () {
                imagen.remove();
            });

            tarjeta.appendChild(imagen);

        }

        const informacion = crearElemento(
            "div",
            "categoria-info"
        );

        const contenido = document.createElement("div");

        const titulo = crearElemento("h3", "", nombre);

        const descripcion = crearElemento(
            "p",
            "",
            `${cantidad} productos`
        );

        const flecha = crearElemento(
            "i",
            "bi bi-arrow-up-right"
        );

        contenido.append(titulo, descripcion);

        informacion.append(contenido, flecha);

        tarjeta.appendChild(informacion);

        listaCategoriasPublicas.appendChild(tarjeta);

    });

}


buscarProducto?.addEventListener(
    "input",
    mostrarProductosPublicos
);

filtroCategoria?.addEventListener(
    "change",
    mostrarProductosPublicos
);

ordenProductos?.addEventListener(
    "change",
    mostrarProductosPublicos
);


if (listaProductosPublicos || listaCategoriasPublicas) {

    cargarProductosPublicos();

}