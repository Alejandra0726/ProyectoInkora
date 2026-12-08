const listaCategoriasMenu = document.getElementById(
    "listaCategoriasMenu"
);

const listaCategoriasVista = document.getElementById(
    "listaCategoriasVista"
);

const listaProductosCategoria = document.getElementById(
    "listaProductosCategoria"
);

const mensajeCategorias = document.getElementById(
    "mensajeCategorias"
);

const mensajeProductosCategoria = document.getElementById(
    "mensajeProductosCategoria"
);

const tituloCategoriaActiva = document.getElementById(
    "tituloCategoriaActiva"
);

const descripcionCategoriaActiva = document.getElementById(
    "descripcionCategoriaActiva"
);

const enlaceCategoria = document.getElementById(
    "enlaceCategoria"
);

let categorias = [];

let categoriaSeleccionada = "";

const reducirMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const formatoPrecio = new Intl.NumberFormat("es-CO", {

    style: "currency",

    currency: "COP",

    maximumFractionDigits: 0

});


/* ==========================================
   CREAR ELEMENTOS
========================================== */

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


/* ==========================================
   NORMALIZAR TEXTO
========================================== */

function normalizarTexto(texto) {

    return String(texto ?? "")

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "")

        .toLowerCase()

        .trim();

}


/* ==========================================
   CANTIDAD DE PRODUCTOS
========================================== */

function textoCantidad(cantidad) {

    return cantidad === 1

        ? "1 producto"

        : `${cantidad} productos`;

}


/* ==========================================
   RUTA DE IMAGEN
========================================== */

function obtenerRutaImagen(ruta) {

    if (!ruta || !String(ruta).trim()) {

        return null;

    }

    try {

        const baseProyecto = new URL(

            "../../",

            window.location.href

        );

        const url = new URL(

            String(ruta).trim().replace(/\\/g, "/"),

            baseProyecto

        );

        if (

            url.protocol === "http:" ||

            url.protocol === "https:"

        ) {

            return url.href;

        }

    } catch (error) {

        return null;

    }

    return null;

}


/* ==========================================
   IDENTIDAD DE CADA CATEGORIA
========================================== */


function obtenerTema(nombre) {

    const categoria = normalizarTexto(nombre);

    // ESCOLAR

    if (
        categoria.includes("escolar") ||
        categoria.includes("cuaderno") ||
        categoria.includes("estudio")
    ) {
        return {
            color: "#347ff0",
            descripcion: "Aprende y descubre",
            icono: "bi bi-book",
            imagen: "../../Assets/img/categorias/escolar.webp"
        };
    }

    // ESCRITURA

    if (
        categoria.includes("escritura") ||
        categoria.includes("lapiz") ||
        categoria.includes("boligrafo")
    ) {
        return {
            color: "#245c9f",
            descripcion: "Ideas que dejan huella",
            icono: "bi bi-pencil",
            imagen: "../../Assets/img/categorias/escritura.webp"
        };
    }

    // OFICINA

    if (
        categoria.includes("oficina") ||
        categoria.includes("archivo") ||
        categoria.includes("escritorio")
    ) {
        return {
            color: "#28a968",
            descripcion: "Organiza tus ideas",
            icono: "bi bi-briefcase",
            imagen: "../../Assets/img/categorias/oficina.webp"
        };
    }

    // MANUALIDADES Y CREATIVIDAD

    if (
        categoria.includes("manual") ||
        categoria.includes("creativ") ||
        categoria.includes("arte") ||
        categoria.includes("pintura")
    ) {
        return {
            color: "#905be8",
            descripcion: "Imagina y crea",
            icono: "bi bi-palette",
            imagen: "../../Assets/img/categorias/creatividad.webp"
        };
    }

    // REGALOS

    if (
        categoria.includes("regalo") ||
        categoria.includes("detalle")
    ) {
        return {
            color: "#e866a9",
            descripcion: "Sorprende e inspira",
            icono: "bi bi-gift",
            imagen: null
        };
    }

    // OTRAS CATEGORIAS

    return {
        color: "#245c9f",
        descripcion: "Descubre nuestra colección",
        icono: "bi bi-grid",
        imagen: null
    };

}
/* ==========================================
   AGRUPAR PRODUCTOS
========================================== */

function agruparCategorias(productos) {

    const grupos = new Map();

    productos.forEach(producto => {

        const nombre = String(

            producto.nombre_categoria ?? ""

        ).trim();

        if (!nombre) {

            return;

        }

        if (!grupos.has(nombre)) {

            grupos.set(nombre, []);

        }

        grupos.get(nombre).push(producto);

    });

    return Array.from(

        grupos,

        ([nombre, productos]) => ({

            nombre,

            productos

        })

    ).sort((a, b) =>

        a.nombre.localeCompare(b.nombre, "es")

    );

}


/* ==========================================
   CONSULTAR PRODUCTOS
========================================== */

async function cargarCategorias() {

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

        if (

            !respuesta.ok ||

            !resultado.success ||

            !Array.isArray(resultado.productos)

        ) {

            throw new Error(

                resultado.mensaje ||

                "No fue posible consultar los productos."

            );

        }

        categorias = agruparCategorias(

            resultado.productos

        );

        if (categorias.length === 0) {

            mostrarEstadoVacio();

            return;

        }

        const parametros = new URLSearchParams(

            window.location.search

        );

        const categoriaUrl = parametros.get("categoria");

        const categoriaExistente = categorias.find(

            categoria => categoria.nombre === categoriaUrl

        );

        categoriaSeleccionada = categoriaExistente

            ? categoriaExistente.nombre

            : categorias[0].nombre;

        mensajeCategorias.hidden = true;

        renderizarMenu();

        renderizarCategorias();

        renderizarProductos();

        actualizarSeleccion();

    } catch (error) {

        console.error(error);

        mensajeCategorias.hidden = false;

        mensajeCategorias.textContent =

            "No fue posible consultar las categorías.";

        mensajeProductosCategoria.hidden = false;

        mensajeProductosCategoria.textContent =

            "No fue posible cargar los productos.";

        listaCategoriasMenu.textContent =

            "Categorías no disponibles.";

    }

}


/* ==========================================
   ESTADO VACIO
========================================== */

function mostrarEstadoVacio() {

    mensajeCategorias.hidden = false;

    mensajeCategorias.textContent =

        "No hay categorías con productos registrados.";

    mensajeProductosCategoria.hidden = false;

    mensajeProductosCategoria.textContent =

        "No hay productos disponibles.";

    listaCategoriasMenu.textContent =

        "No hay categorías disponibles.";

}


/* ==========================================
   MENU LATERAL
========================================== */

function renderizarMenu() {

    listaCategoriasMenu.replaceChildren();

    categorias.forEach(categoria => {

        const tema = obtenerTema(categoria.nombre);

        const boton = crearElemento(

            "button",

            "boton-categoria-menu"

        );

        boton.type = "button";

        boton.dataset.categoria = categoria.nombre;

        const icono = crearElemento(

            "i",

            tema.icono

        );

        const nombre = crearElemento(

            "span",

            "",

            categoria.nombre

        );

        const cantidad = crearElemento(

            "small",

            "",

            categoria.productos.length

        );

        boton.append(

            icono,

            nombre,

            cantidad

        );

        boton.addEventListener("click", function () {

            seleccionarCategoria(categoria.nombre);

        });

        listaCategoriasMenu.appendChild(boton);

    });

}


/* ==========================================
   DECORACIONES
========================================== */

function crearDecoraciones(tema) {

    const decoracion = crearElemento(

        "div",

        "decoracion-categoria"

    );

    decoracion.setAttribute("aria-hidden", "true");

    const trazo = crearElemento(

        "span",

        "trazo-categoria"

    );

    const puntos = crearElemento(

        "span",

        "puntos-categoria"

    );

    const icono = crearElemento(

        "i",

        `icono-categoria ${tema.icono}`

    );

    decoracion.append(

        trazo,

        puntos,

        icono

    );

    return decoracion;

}


/* ==========================================
   IMAGEN VACIA
========================================== */

function crearImagenVacia() {

    const contenedor = crearElemento(

        "div",

        "placeholder-categoria"

    );

    contenedor.append(

        crearElemento("i", "bi bi-image"),

        crearElemento(

            "span",

            "",

            "Imagen no disponible"

        )

    );

    return contenedor;

}


/* ==========================================
   COLLAGE DE PRODUCTOS
========================================== */

function crearCollage(productos) {

    const collage = crearElemento(

        "div",

        "collage-categoria"

    );

    const productosConImagen = productos

        .filter(producto =>

            obtenerRutaImagen(producto.imagen_url)

        )

        .slice(0, 3);

    collage.dataset.total = productosConImagen.length;

    if (productosConImagen.length === 0) {

        collage.appendChild(

            crearImagenVacia()

        );

        return collage;

    }

    const posiciones = [

        "uno",

        "dos",

        "tres"

    ];

    productosConImagen.forEach((producto, index) => {

        const caja = crearElemento(

            "div",

            `producto-collage ${posiciones[index]}`

        );

        const imagen = document.createElement("img");

        imagen.alt = producto.nombre || "Producto";

        imagen.loading = "lazy";

        imagen.addEventListener("error", function () {

            caja.remove();

            const restantes = collage.querySelectorAll(

                ".producto-collage"

            );

            collage.dataset.total = restantes.length;

            restantes.forEach((elemento, posicion) => {

                elemento.className =

                    `producto-collage ${posiciones[posicion]}`;

            });

            if (restantes.length === 0) {

                collage.replaceChildren(

                    crearImagenVacia()

                );

            }

        });

        caja.appendChild(imagen);

        collage.appendChild(caja);

        imagen.src = obtenerRutaImagen(

            producto.imagen_url

        );

    });

    return collage;

}


/* ==========================================
   VISUAL DE CATEGORIA
========================================== */

function crearVisualCategoria(categoria, tema) {

    const visual = crearElemento(

        "div",

        "visual-categoria"

    );

    if (tema.imagen) {

        const imagen = crearElemento(

            "img",

            "foto-categoria"

        );

        imagen.alt = categoria.nombre;

        imagen.loading = "lazy";

        imagen.addEventListener("error", function () {

            imagen.replaceWith(

                crearCollage(categoria.productos)

            );

        });

        visual.appendChild(imagen);

        imagen.src = tema.imagen;

    } else {

        visual.appendChild(

            crearCollage(categoria.productos)

        );

    }

    visual.appendChild(

        crearDecoraciones(tema)

    );

    return visual;

}


/* ==========================================
   MOVIMIENTO 3D
========================================== */

function activarMovimientoTarjeta(tarjeta) {

    tarjeta.addEventListener("pointermove", function (evento) {

        if (

            reducirMovimiento.matches ||

            evento.pointerType !== "mouse" ||

            window.innerWidth <= 768

        ) {

            return;

        }

        const rectangulo = tarjeta.getBoundingClientRect();

        const x = evento.clientX - rectangulo.left;

        const y = evento.clientY - rectangulo.top;

        const centroX = rectangulo.width / 2;

        const centroY = rectangulo.height / 2;

        const rotacionX = Math.max(

            -3,

            Math.min(3, ((y - centroY) / centroY) * -3)

        );

        const rotacionY = Math.max(

            -3,

            Math.min(3, ((x - centroX) / centroX) * 3)

        );

        tarjeta.style.setProperty(

            "--rotacion-x",

            `${rotacionX}deg`

        );

        tarjeta.style.setProperty(

            "--rotacion-y",

            `${rotacionY}deg`

        );

    });

    tarjeta.addEventListener("pointerleave", function () {

        tarjeta.style.setProperty(

            "--rotacion-x",

            "0deg"

        );

        tarjeta.style.setProperty(

            "--rotacion-y",

            "0deg"

        );

    });

}


/* ==========================================
   TARJETA DE CATEGORIA
========================================== */

function crearTarjetaCategoria(categoria, index) {

    const tema = obtenerTema(categoria.nombre);

    const tarjeta = crearElemento(

        "button",

        "tarjeta-categoria-vista entrada-categoria"

    );

    tarjeta.type = "button";

    tarjeta.dataset.categoria = categoria.nombre;

    tarjeta.setAttribute(

        "aria-label",

        `Ver productos de ${categoria.nombre}`

    );

    tarjeta.setAttribute(

        "aria-controls",

        "listaProductosCategoria"

    );

    tarjeta.style.setProperty(

        "--color-categoria",

        tema.color

    );

    tarjeta.style.setProperty(

        "--retraso",

        `${Math.min(index, 10) * 80}ms`

    );

    const visual = crearVisualCategoria(

        categoria,

        tema

    );

    const informacion = crearElemento(

        "div",

        "info-categoria-vista"

    );

    const nombre = crearElemento(

        "h3",

        "",

        categoria.nombre

    );

    const descripcion = crearElemento(

        "p",

        "",

        tema.descripcion

    );

    const cantidad = crearElemento(

        "small",

        "",

        textoCantidad(categoria.productos.length)

    );

    const flecha = crearElemento(

        "span",

        "flecha-categoria"

    );

    flecha.appendChild(

        crearElemento(

            "i",

            "bi bi-arrow-right"

        )

    );

    informacion.append(

        nombre,

        descripcion,

        cantidad,

        flecha

    );

    tarjeta.append(

        visual,

        informacion

    );

    tarjeta.addEventListener("click", function () {

        seleccionarCategoria(categoria.nombre);

    });

    activarMovimientoTarjeta(tarjeta);

    return tarjeta;

}


/* ==========================================
   MOSTRAR CATEGORIAS
========================================== */

function renderizarCategorias() {

    listaCategoriasVista.replaceChildren();

    categorias.forEach((categoria, index) => {

        listaCategoriasVista.appendChild(

            crearTarjetaCategoria(

                categoria,

                index

            )

        );

    });

}


/* ==========================================
   IMAGEN DE PRODUCTO
========================================== */

function crearImagenProducto(producto) {

    const contenedor = crearElemento(

        "div",

        "producto-imagen"

    );

    const ruta = obtenerRutaImagen(

        producto.imagen_url

    );

    function mostrarImagenVacia() {

        contenedor.replaceChildren(

            crearElemento("i", "bi bi-image"),

            crearElemento(

                "span",

                "",

                "Imagen no disponible"

            )

        );

    }

    if (!ruta) {

        mostrarImagenVacia();

        return contenedor;

    }

    const imagen = document.createElement("img");

    imagen.alt = producto.nombre || "Producto INKORA";

    imagen.loading = "lazy";

    imagen.addEventListener(

        "error",

        mostrarImagenVacia

    );

    contenedor.appendChild(imagen);

    imagen.src = ruta;

    return contenedor;

}


/* ==========================================
   TARJETA DE PRODUCTO
========================================== */

function crearTarjetaProducto(producto, index) {

    const tarjeta = crearElemento(

        "article",

        "producto-card entrada-producto-categoria"

    );

    tarjeta.style.setProperty(

        "--retraso",

        `${Math.min(index, 10) * 70}ms`

    );

    const imagen = crearImagenProducto(producto);

    const contenido = crearElemento(

        "div",

        "producto-contenido"

    );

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

        producto.precio_venta != null &&

        String(producto.precio_venta).trim() !== "" &&

        Number.isFinite(valor) &&

        valor >= 0;

    const precio = crearElemento(

        "strong",

        "producto-precio",

        precioValido

            ? formatoPrecio.format(valor)

            : "Precio no disponible"

    );

    const stock = Number(producto.stock);

    const disponible = Number.isFinite(stock) && stock > 0;

    const estado = crearElemento(

        "span",

        disponible

            ? "stock-disponible"

            : "stock-agotado",

        disponible

            ? "Disponible"

            : "Agotado"

    );

    const acciones = crearElemento(

        "div",

        "producto-acciones"

    );

    if (disponible && precioValido) {

        const boton = crearElemento(

            "a",

            "btn-principal"

        );

        boton.href = "../Account/Login.html";

        boton.append(

            crearElemento("i", "bi bi-bag"),

            document.createTextNode(" Comprar")

        );

        acciones.appendChild(boton);

    } else {

        const boton = crearElemento(

            "button",

            "btn-agotado",

            disponible

                ? "Compra no disponible"

                : "Producto agotado"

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

    tarjeta.append(

        imagen,

        contenido

    );

    return tarjeta;

}


/* ==========================================
   MOSTRAR PRODUCTOS FILTRADOS
========================================== */

function renderizarProductos() {

    listaProductosCategoria.replaceChildren();

    const categoria = categorias.find(

        item => item.nombre === categoriaSeleccionada

    );

    if (!categoria) {

        mensajeProductosCategoria.hidden = false;

        mensajeProductosCategoria.textContent =

            "Selecciona una categoría.";

        return;

    }

    tituloCategoriaActiva.textContent =

        `Productos de ${categoria.nombre}`;

    descripcionCategoriaActiva.textContent =

        `${textoCantidad(categoria.productos.length)} en esta categoría.`;

    enlaceCategoria.href =

        `Productos.html?categoria=${encodeURIComponent(categoria.nombre)}`;

    if (categoria.productos.length === 0) {

        mensajeProductosCategoria.hidden = false;

        mensajeProductosCategoria.textContent =

            "No hay productos en esta categoría.";

        return;

    }

    mensajeProductosCategoria.hidden = true;

    categoria.productos.forEach((producto, index) => {

        listaProductosCategoria.appendChild(

            crearTarjetaProducto(

                producto,

                index

            )

        );

    });

}


/* ==========================================
   RESALTAR SELECCION
========================================== */

function actualizarSeleccion() {

    document.querySelectorAll(

        ".tarjeta-categoria-vista, .boton-categoria-menu"

    ).forEach(elemento => {

        const activa =

            elemento.dataset.categoria === categoriaSeleccionada;

        if (

            elemento.classList.contains(

                "tarjeta-categoria-vista"

            )

        ) {

            elemento.classList.toggle(

                "activa",

                activa

            );

        } else {

            elemento.classList.toggle(

                "activo",

                activa

            );

        }

        elemento.setAttribute(

            "aria-pressed",

            String(activa)

        );

    });

}


/* ==========================================
   SELECCIONAR CATEGORIA
========================================== */

function seleccionarCategoria(nombre) {

    categoriaSeleccionada = nombre;

    actualizarSeleccion();

    renderizarProductos();

    const url = new URL(window.location.href);

    url.searchParams.set(

        "categoria",

        nombre

    );

    window.history.replaceState(

        null,

        "",

        url

    );

    document.getElementById(

        "productosCategoria"

    ).scrollIntoView({

        behavior: reducirMovimiento.matches

            ? "instant"

            : "smooth",

        block: "start"

    });

}


/* ==========================================
   INICIAR
========================================== */

cargarCategorias();