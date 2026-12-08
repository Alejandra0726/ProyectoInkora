(function () {

    "use strict";


    const obtener = id => document.getElementById(id);

    const cuerpo = document.body;

    const botonMenu = obtener("toggleMenuProveedor");

    const overlay = obtener("overlayProveedor");

    const menu = obtener("menuProveedor");


    const pantallaMovil = window.matchMedia(
        "(max-width: 850px)"
    );

    const reducirMovimiento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    let productosCarrusel = [];

    let posicionCarrusel = 0;

    let intervaloCarrusel = null;

    let carruselPausado = false;

    let carruselEnInteraccion = false;


    const formatoPrecio = new Intl.NumberFormat("es-CO", {

        style: "currency",

        currency: "COP",

        maximumFractionDigits: 0

    });


    /* =====================================
       CREAR ELEMENTOS
    ===================================== */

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


    function escribir(id, valor) {

        const elemento = obtener(id);

        if (elemento) {

            elemento.textContent = valor ?? "—";

        }

    }


    function normalizar(texto) {

        return String(texto ?? "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim();

    }


    /* =====================================
       FECHA ACTUAL
    ===================================== */

    function mostrarFecha() {

        const fecha = new Intl.DateTimeFormat("es-CO", {

            day: "numeric",

            month: "long",

            year: "numeric"

        }).format(new Date());

        escribir("fechaActualProveedor", fecha);

    }


    /* =====================================
       MENU LATERAL
    ===================================== */

    function actualizarMenu() {

        const abierto = pantallaMovil.matches

            ? cuerpo.classList.contains("ip-menu-movil")

            : !cuerpo.classList.contains("ip-menu-cerrado");


        botonMenu?.setAttribute(

            "aria-expanded",

            String(abierto)

        );


        if (menu) {

            menu.inert = !abierto;

        }


        if (overlay) {

            overlay.hidden = !(

                pantallaMovil.matches && abierto

            );

        }

    }


    function alternarMenu() {

        if (pantallaMovil.matches) {

            cuerpo.classList.toggle("ip-menu-movil");

        } else {

            cuerpo.classList.toggle("ip-menu-cerrado");

        }

        actualizarMenu();

    }


    function cerrarMenuMovil() {

        cuerpo.classList.remove("ip-menu-movil");

        actualizarMenu();

    }


    botonMenu?.addEventListener(

        "click",

        alternarMenu

    );


    overlay?.addEventListener(

        "click",

        cerrarMenuMovil

    );


    pantallaMovil.addEventListener("change", function () {

        cuerpo.classList.remove("ip-menu-movil");

        actualizarMenu();

    });


    menu?.addEventListener("click", function (evento) {

        if (

            pantallaMovil.matches &&

            evento.target.closest("a")

        ) {

            cerrarMenuMovil();

        }

    });


    document.addEventListener("keydown", function (evento) {

        if (

            evento.key === "Escape" &&

            cuerpo.classList.contains("ip-menu-movil")

        ) {

            cerrarMenuMovil();

            botonMenu?.focus();

        }

    });


    /* =====================================
       RUTAS DE IMAGENES
    ===================================== */

    function obtenerRutaImagen(ruta) {

        if (!ruta || !String(ruta).trim()) {

            return null;

        }

        try {

            const valor = String(ruta)

                .trim()

                .replace(/\\/g, "/");


            const baseProyecto = new URL(

                "../../",

                window.location.href

            );


            let url;


            if (

                valor.startsWith("../") ||

                valor.startsWith("./")

            ) {

                url = new URL(

                    valor,

                    window.location.href

                );

            } else {

                url = new URL(

                    valor,

                    baseProyecto

                );

            }


            if (

                url.protocol === "https:" ||

                url.protocol === "http:"

            ) {

                return url.href;

            }

        } catch (error) {

            console.error(

                "Ruta de imagen inválida",

                error

            );

        }

        return null;

    }


    /* =====================================
       IDENTIDAD DEL PROVEEDOR
    ===================================== */

    function aplicarIdentidad(proveedor) {

        if (typeof proveedor === "string") {

            proveedor = {

                nombre: proveedor

            };

        }


        if (!proveedor || typeof proveedor !== "object") {

            return;

        }


        const nombre = String(

            proveedor.nombre ?? ""

        ).trim();


        if (!nombre) {

            return;

        }


        document.querySelectorAll("[data-nombre-proveedor]")

            .forEach(elemento => {

                elemento.textContent = nombre;

            });


        escribir("marcaProveedor", nombre);

        escribir("nombreProveedor", nombre);


        const marca = normalizar(nombre)

            .replace(/[^a-z0-9]/g, "");


        let color = "#245c9f";

        let fondo = "#e8f1fc";


        if (marca === "kores") {

            color = "#b51e35";

            fondo = "#fbe8ec";

        } else if (marca === "offiesco") {

            color = "#245c9f";

            fondo = "#e3eefb";

        }


        document.documentElement.style.setProperty(

            "--ip-accent",

            color

        );


        document.documentElement.style.setProperty(

            "--ip-accent-light",

            fondo

        );


        const contenedorLogo = obtener(

            "logoProveedorContenedor"

        );


        const rutaLogo = obtenerRutaImagen(

            proveedor.logo

        );


        if (contenedorLogo) {

            contenedorLogo.replaceChildren(

                crearElemento("i", "bi bi-building")

            );


            if (rutaLogo) {

                const imagen = document.createElement("img");

                imagen.alt = nombre;


                imagen.addEventListener("error", function () {

                    contenedorLogo.replaceChildren(

                        crearElemento("i", "bi bi-building")

                    );

                });


                contenedorLogo.replaceChildren(imagen);

                imagen.src = rutaLogo;

            }

        }

    }


    /* =====================================
       ESTADO DE PRODUCTOS
    ===================================== */

    function obtenerEstadoProducto(producto) {

        if (

            producto.stock == null ||

            producto.stock === ""

        ) {

            return {

                clase: "",

                texto: "Sin información"

            };

        }


        const stock = Number(producto.stock);

        const minimo = Number(producto.stock_minimo);


        if (!Number.isFinite(stock) || stock < 0) {

            return {

                clase: "",

                texto: "Sin información"

            };

        }


        if (stock === 0) {

            return {

                clase: "rojo",

                texto: "Agotado"

            };

        }


        if (

            producto.stock_minimo == null ||

            producto.stock_minimo === "" ||

            !Number.isFinite(minimo) ||

            minimo < 0

        ) {

            return {

                clase: "",

                texto: "Stock sin clasificar"

            };

        }


        if (stock <= minimo) {

            return {

                clase: "amarillo",

                texto: "Stock bajo"

            };

        }


        return {

            clase: "verde",

            texto: "Disponible"

        };

    }


    /* =====================================
       INDICADORES DEL INVENTARIO
    ===================================== */

    function actualizarInventario(productos) {

        let disponibles = 0;

        let bajos = 0;

        let agotados = 0;

        let unidades = 0;

        let sinClasificar = 0;


        productos.forEach(producto => {

            const estado = obtenerEstadoProducto(producto);


            const stock = Number(producto.stock);


            if (

                producto.stock != null &&

                producto.stock !== "" &&

                Number.isFinite(stock) &&

                stock >= 0

            ) {

                unidades += stock;

            }


            if (estado.clase === "verde") {

                disponibles++;

            } else if (estado.clase === "amarillo") {

                bajos++;

            } else if (estado.clase === "rojo") {

                agotados++;

            } else {

                sinClasificar++;

            }

        });


        escribir(

            "totalProductosProveedor",

            productos.length

        );


        escribir(

            "totalUnidadesProveedor",

            unidades

        );


        escribir(

            "totalStockBajoProveedor",

            bajos

        );


        escribir(

            "totalAgotadosProveedor",

            agotados

        );


        escribir("cantidadDisponible", disponibles);

        escribir("cantidadStockBajo", bajos);

        escribir("cantidadAgotado", agotados);


        actualizarBarra(

            "barraDisponible",

            disponibles,

            productos.length

        );


        actualizarBarra(

            "barraStockBajo",

            bajos,

            productos.length

        );


        actualizarBarra(

            "barraAgotado",

            agotados,

            productos.length

        );


        const aviso = obtener(

            "avisoInventarioProveedor"

        );


        if (aviso) {

            aviso.hidden = sinClasificar === 0;

            aviso.textContent =

                `${sinClasificar} productos sin información suficiente de stock.`;

        }

    }


    function actualizarBarra(id, cantidad, total) {

        const barra = obtener(id);


        if (!barra) {

            return;

        }


        const porcentaje = total > 0

            ? cantidad / total * 100

            : 0;


        barra.style.width = `${porcentaje}%`;


        barra.title = porcentaje.toFixed(1) + "%";

    }


    /* =====================================
       MOSTRAR IMAGEN DEL CARRUSEL
    ===================================== */

    function mostrarImagenCarrusel() {

        const imagen = obtener(

            "imagenCarruselProveedor"

        );


        const vacio = obtener(

            "carruselProveedorVacio"

        );


        if (!imagen || !vacio) {

            return;

        }


        const producto = productosCarrusel[posicionCarrusel];


        if (!producto) {

            imagen.hidden = true;

            imagen.removeAttribute("src");

            vacio.hidden = false;

            escribir("nombreCarruselProveedor", "");

            return;

        }


        const ruta = obtenerRutaImagen(

            producto.imagen_url

        );


        if (!ruta) {

            imagen.hidden = true;

            vacio.hidden = false;

            return;

        }


        imagen.classList.remove("ip-image-enter");


        imagen.onload = function () {

            imagen.hidden = false;

            vacio.hidden = true;

            void imagen.offsetWidth;

            imagen.classList.add("ip-image-enter");

        };


        imagen.onerror = function () {

            imagen.hidden = true;

            vacio.hidden = false;

            escribir(

                "nombreCarruselProveedor",

                "Imagen no disponible"

            );

        };


        imagen.alt = producto.nombre || "Producto";

        imagen.src = ruta;


        escribir(

            "nombreCarruselProveedor",

            producto.nombre || ""

        );


        actualizarPuntosCarrusel();

    }


    /* =====================================
       NAVEGACION DEL CARRUSEL
    ===================================== */

    function siguienteImagen() {

        if (productosCarrusel.length === 0) {

            return;

        }


        posicionCarrusel = (

            posicionCarrusel + 1

        ) % productosCarrusel.length;


        mostrarImagenCarrusel();

    }


    function anteriorImagen() {

        if (productosCarrusel.length === 0) {

            return;

        }


        posicionCarrusel = (

            posicionCarrusel - 1 +

            productosCarrusel.length

        ) % productosCarrusel.length;


        mostrarImagenCarrusel();

    }


    function detenerCarrusel() {

        clearInterval(intervaloCarrusel);

        intervaloCarrusel = null;

    }


    function activarCarrusel() {

        detenerCarrusel();


        if (

            productosCarrusel.length < 2 ||

            carruselPausado ||

            carruselEnInteraccion ||

            reducirMovimiento.matches ||

            document.hidden

        ) {

            return;

        }


        intervaloCarrusel = setInterval(

            siguienteImagen,

            4500

        );

    }


    /* =====================================
       BOTON DE PAUSA
    ===================================== */

    function actualizarBotonPausa() {

        const boton = obtener("pausarProveedor");


        if (!boton) {

            return;

        }


        const icono = crearElemento(

            "i",

            carruselPausado

                ? "bi bi-play-fill"

                : "bi bi-pause-fill"

        );


        boton.replaceChildren(icono);


        boton.setAttribute(

            "aria-label",

            carruselPausado

                ? "Reproducir carrusel"

                : "Pausar carrusel"

        );

    }


    /* =====================================
       INDICADORES DEL CARRUSEL
    ===================================== */

    function crearPuntosCarrusel() {

        const contenedor = obtener(

            "indicadoresCarruselProveedor"

        );


        if (!contenedor) {

            return;

        }


        contenedor.replaceChildren();


        if (productosCarrusel.length < 2) {

            return;

        }


        productosCarrusel.forEach((producto, index) => {

            const boton = document.createElement("button");

            boton.type = "button";


            boton.setAttribute(

                "aria-label",

                `Mostrar ${producto.nombre || "producto"}`

            );


            boton.addEventListener("click", function () {

                posicionCarrusel = index;

                mostrarImagenCarrusel();

                activarCarrusel();

            });


            contenedor.appendChild(boton);

        });

    }


    function actualizarPuntosCarrusel() {

        const puntos = document.querySelectorAll(

            "#indicadoresCarruselProveedor button"

        );


        puntos.forEach((punto, index) => {

            punto.classList.toggle(

                "active",

                index === posicionCarrusel

            );


            punto.setAttribute(

                "aria-pressed",

                String(index === posicionCarrusel)

            );

        });

    }


    /* =====================================
       CARGAR PRODUCTOS EN EL CARRUSEL
    ===================================== */

    function cargarCarrusel(productos) {

        detenerCarrusel();


        if (!obtener("carruselProveedor")) {

            return;

        }


        productosCarrusel = productos.filter(producto =>

            obtenerRutaImagen(producto.imagen_url)

        ).slice(0, 5);


        posicionCarrusel = 0;


        const controles = obtener(

            "controlesCarruselProveedor"

        );


        if (controles) {

            controles.hidden = productosCarrusel.length < 2;

        }


        crearPuntosCarrusel();

        mostrarImagenCarrusel();

        activarCarrusel();

    }


    obtener("siguienteProveedor")

        ?.addEventListener("click", function () {

            siguienteImagen();

            activarCarrusel();

        });


    obtener("anteriorProveedor")

        ?.addEventListener("click", function () {

            anteriorImagen();

            activarCarrusel();

        });


    obtener("pausarProveedor")

        ?.addEventListener("click", function () {

            carruselPausado = !carruselPausado;

            actualizarBotonPausa();

            activarCarrusel();

        });


    const carrusel = obtener("carruselProveedor");


    function actualizarInteraccionCarrusel() {

        carruselEnInteraccion = Boolean(

            carrusel?.matches(":hover") ||

            carrusel?.contains(document.activeElement)

        );

        activarCarrusel();

    }


    carrusel?.addEventListener(

        "mouseenter",

        actualizarInteraccionCarrusel

    );


    carrusel?.addEventListener(

        "mouseleave",

        actualizarInteraccionCarrusel

    );


    carrusel?.addEventListener(

        "focusin",

        actualizarInteraccionCarrusel

    );


    carrusel?.addEventListener("focusout", function () {

        setTimeout(actualizarInteraccionCarrusel, 0);

    });


    document.addEventListener(

        "visibilitychange",

        activarCarrusel

    );


    reducirMovimiento.addEventListener(

        "change",

        activarCarrusel

    );


    /* =====================================
       CREAR TARJETA DE PRODUCTO
    ===================================== */

    function crearTarjetaProducto(producto) {

        const tarjeta = crearElemento(

            "article",

            "ip-product"

        );


        const imagenContenedor = crearElemento(

            "div",

            "ip-product-image"

        );


        const ruta = obtenerRutaImagen(

            producto.imagen_url

        );


        function mostrarPlaceholder() {

            imagenContenedor.replaceChildren(

                crearElemento("i", "bi bi-image")

            );

        }


        if (ruta) {

            const imagen = document.createElement("img");

            imagen.alt = producto.nombre || "Producto";

            imagen.loading = "lazy";


            imagen.addEventListener(

                "error",

                mostrarPlaceholder

            );


            imagenContenedor.appendChild(imagen);

            imagen.src = ruta;

        } else {

            mostrarPlaceholder();

        }


        const contenido = crearElemento(

            "div",

            "ip-product-content"

        );


        const categoria = crearElemento(

            "span",

            "ip-product-category",

            producto.nombre_categoria || "Producto"

        );


        const nombre = crearElemento(

            "h3",

            "",

            producto.nombre || "Producto"

        );


        const valorPrecio = Number(

            producto.precio_venta

        );


        const precioValido =

            producto.precio_venta != null &&

            String(producto.precio_venta).trim() !== "" &&

            Number.isFinite(valorPrecio) &&

            valorPrecio >= 0;


        const precio = crearElemento(

            "strong",

            "",

            precioValido

                ? formatoPrecio.format(valorPrecio)

                : "Precio no disponible"

        );


        const stock = crearElemento(

            "span",

            "ip-product-stock",

            producto.stock == null || producto.stock === ""

                ? "Stock no disponible"

                : `${producto.stock} unidades en existencia`

        );


        const estadoProducto = obtenerEstadoProducto(

            producto

        );


        const estado = crearElemento(

            "span",

            `estado ${estadoProducto.clase}`,

            estadoProducto.texto

        );


        const enlace = crearElemento(

            "a",

            "ip-text-link",

            "Gestionar catálogo"

        );


        enlace.href = "Productos.html";


        enlace.appendChild(

            crearElemento("i", "bi bi-arrow-right")

        );


        contenido.append(

            categoria,

            nombre,

            precio,

            stock,

            estado,

            enlace

        );


        tarjeta.append(

            imagenContenedor,

            contenido

        );


        return tarjeta;

    }


    /* =====================================
       MOSTRAR CATALOGO
    ===================================== */

    function renderizarProductos(productos) {

        const contenedor = obtener(

            "catalogoProveedorDashboard"

        );


        const mensaje = obtener(

            "mensajeCatalogoProveedor"

        );


        if (!contenedor || !mensaje) {

            return;

        }


        contenedor.replaceChildren();


        if (productos.length === 0) {

            mensaje.hidden = false;


            mensaje.replaceChildren(

                crearElemento("i", "bi bi-box-seam"),

                crearElemento(

                    "p",

                    "",

                    "Todavía no tienes productos registrados."

                )

            );


            return;

        }


        mensaje.hidden = true;


        productos.slice(0, 4).forEach(producto => {

            contenedor.appendChild(

                crearTarjetaProducto(producto)

            );

        });

    }


    /* =====================================
       ESTADOS DE SOLICITUDES
    ===================================== */

    function obtenerClaseEstado(estado) {

        const nombre = normalizar(estado);


        if (

            nombre === "pendiente" ||

            nombre === "pendientes"

        ) {

            return "pendiente";

        }


        if (

            nombre === "aprobada" ||

            nombre === "aprobado" ||

            nombre === "aceptada"

        ) {

            return "aprobada";

        }


        if (

            nombre === "rechazada" ||

            nombre === "rechazado"

        ) {

            return "rechazada";

        }


        return "";

    }


    /* =====================================
       INDICADORES DE SOLICITUDES
    ===================================== */

    function actualizarSolicitudes(solicitudes) {

        let pendientes = 0;

        let aprobadas = 0;

        let rechazadas = 0;


        solicitudes.forEach(solicitud => {

            const estado = obtenerClaseEstado(

                solicitud.estado

            );


            if (estado === "pendiente") {

                pendientes++;

            }


            if (estado === "aprobada") {

                aprobadas++;

            }


            if (estado === "rechazada") {

                rechazadas++;

            }

        });


        escribir(

            "totalSolicitudesProveedor",

            solicitudes.length

        );


        escribir("cantidadPendientes", pendientes);

        escribir("cantidadAprobadas", aprobadas);

        escribir("cantidadRechazadas", rechazadas);


        const total = solicitudes.length;


        const grafica = obtener(

            "graficaSolicitudesProveedor"

        );


        if (!grafica) {

            return;

        }


        if (total === 0) {

            grafica.style.background = "#e8edf4";

            return;

        }


        const primerCorte = pendientes / total * 100;


        const segundoCorte = (

            pendientes + aprobadas

        ) / total * 100;


        const tercerCorte = (

            pendientes + aprobadas + rechazadas

        ) / total * 100;


        grafica.style.background = `

            conic-gradient(

                #e1aa4c 0% ${primerCorte}%,

                #16875b ${primerCorte}% ${segundoCorte}%,

                #d26777 ${segundoCorte}% ${tercerCorte}%,

                #e8edf4 ${tercerCorte}% 100%

            )

        `;

    }


    /* =====================================
       TABLA DE SOLICITUDES
    ===================================== */

    function renderizarSolicitudes(solicitudes) {

        const tabla = obtener(

            "solicitudesRecientesProveedor"

        );


        if (!tabla) {

            return;

        }


        tabla.replaceChildren();


        if (solicitudes.length === 0) {

            const fila = document.createElement("tr");


            const celda = crearElemento(

                "td",

                "ip-table-empty",

                "Todavía no tienes solicitudes registradas."

            );


            celda.colSpan = 5;


            fila.appendChild(celda);

            tabla.appendChild(fila);


            return;

        }


        const recientes = [...solicitudes]

            .sort((a, b) =>

                String(b.fecha ?? "").localeCompare(

                    String(a.fecha ?? "")

                )

            ).slice(0, 5);


        recientes.forEach(solicitud => {

            const fila = document.createElement("tr");


            const valores = [

                solicitud.referencia ?? "—",

                solicitud.producto ?? "—",

                solicitud.cantidad ?? "—",

                solicitud.fecha ?? "—"

            ];


            valores.forEach(valor => {

                fila.appendChild(

                    crearElemento("td", "", valor)

                );

            });


            const celdaEstado = document.createElement("td");


            const estado = crearElemento(

                "span",

                `ip-status ${obtenerClaseEstado(solicitud.estado)}`,

                solicitud.estado || "Sin información"

            );


            celdaEstado.appendChild(estado);

            fila.appendChild(celdaEstado);

            tabla.appendChild(fila);

        });

    }


    /* =====================================
       RECIBIR INFORMACION REAL
    ===================================== */

    function actualizarDashboard(datos) {

        if (!datos || typeof datos !== "object") {

            return;

        }


        if (datos.proveedor) {

            aplicarIdentidad(datos.proveedor);

        }


        if (Array.isArray(datos.productos)) {

            actualizarInventario(datos.productos);

            renderizarProductos(datos.productos);

            cargarCarrusel(datos.productos);

        }


        if (Array.isArray(datos.solicitudes)) {

            actualizarSolicitudes(datos.solicitudes);

            renderizarSolicitudes(datos.solicitudes);

        }

    }


    /* =====================================
       CONEXION CON LOS CONTROLADORES
    ===================================== */

    window.InkoraProveedorVisual = {

        actualizar: actualizarDashboard

    };


    /* =====================================
       INICIALIZAR INTERFAZ
    ===================================== */

    mostrarFecha();

    actualizarMenu();

    actualizarBotonPausa();

})();