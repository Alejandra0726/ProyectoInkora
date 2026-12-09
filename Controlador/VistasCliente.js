(function () {

    "use strict";

    if (!document.body.classList.contains("inkora-shop")) {
        return;
    }

    const paginaActual = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();

    const encabezado = document.getElementById("shopHeader");

    const footer = document.getElementById("shopFooter");

    const parametros = new URLSearchParams(
        window.location.search
    );

    const rutaCatalogo = "Catalogo.html?coleccion=todos";

    const rutaHistorial = "Historial.html?v=4";


    /* =========================================
       NAVEGACION COMERCIAL
    ========================================= */

    const enlaces = [

        {
            pagina: "Dashboard.html",
            nombre: "Inicio"
        },

        {
            pagina: rutaCatalogo,
            nombre: "Todos los productos"
        },

        {
            pagina: "Catalogo.html?coleccion=escolar",
            nombre: "Escolar"
        },

        {
            pagina: "Catalogo.html?coleccion=oficina",
            nombre: "Oficina"
        },

        {
            pagina: "Catalogo.html?coleccion=creatividad",
            nombre: "Creatividad"
        },

        {
            pagina: "Catalogo.html?coleccion=regalos",
            nombre: "Regalos"
        },

        {
            pagina: "Ofertas.html",
            nombre: "Ofertas"
        },

        {
            pagina: rutaHistorial,
            nombre: "Mis compras"
        }

    ];


    function esActivo(ruta) {

        const url = new URL(
            ruta,
            window.location.href
        );

        const archivo = url.pathname
            .split("/")
            .pop()
            .toLowerCase();

        if (archivo !== paginaActual) {
            return false;
        }

        if (archivo === "catalogo.html") {

            const coleccionActual =
                parametros.get("coleccion") || "todos";

            const coleccionEnlace =
                url.searchParams.get("coleccion") || "todos";

            return coleccionActual === coleccionEnlace;

        }

        return true;

    }


    /* =========================================
       ENCABEZADO COMERCIAL PREMIUM
    ========================================= */

    function generarEncabezado() {

        if (!encabezado) {
            return;
        }

        const navegacion = enlaces.map(enlace => `

            <a href="${enlace.pagina}"
               class="${esActivo(enlace.pagina) ? "active" : ""}"
               ${esActivo(enlace.pagina)
                    ? 'aria-current="page"'
                    : ""}>

                ${enlace.nombre}

            </a>

        `).join("");


        encabezado.className = "shop-header";

        encabezado.innerHTML = `

            <div class="shop-announcement">

                <i class="bi bi-stars"></i>

                Papelería, creatividad y todo para tus ideas.

            </div>


            <div class="contenedor shop-header-main">

                <button type="button"
                        class="shop-menu-toggle"
                        id="shopMenuToggle"
                        aria-label="Abrir menú"
                        aria-expanded="false"
                        aria-controls="shopNavigation">

                    <i class="bi bi-list"></i>

                </button>


                <a href="Dashboard.html"
                   class="shop-brand">

                    <img src="../../Assets/img/logo-inkora.png"
                         alt="Logo INKORA">

                    <strong>INKORA.</strong>

                </a>


                <form class="shop-search"
                      action="Catalogo.html"
                      method="GET"
                      id="shopSearch">

                    <input type="hidden"
                           name="coleccion"
                           value="todos">

                    <i class="bi bi-search"></i>

                    <input type="search"
                           name="q"
                           id="shopBusqueda"
                           placeholder="¿Qué estás buscando?"
                           aria-label="Buscar productos"
                           autocomplete="off">

                    <button type="submit"
                            aria-label="Buscar">

                        <i class="bi bi-arrow-right"></i>

                    </button>

                </form>


                <!-- ACCESOS PERSONALES -->

                <div class="shop-header-actions shop-access-actions">


                    <!-- MI CUENTA -->

                    <a href="Perfil.html"
                       class="shop-access-account"
                       aria-label="Mi cuenta">

                        <span class="shop-account-avatar">

                            <i class="bi bi-person"></i>

                        </span>

                        <div class="shop-access-text">

                            <small id="shopSaludoCliente">

                                Bienvenido

                            </small>

                            <strong>Mi cuenta</strong>

                        </div>

                        <i class="bi bi-chevron-right shop-access-arrow"></i>

                    </a>


                    <!-- CARRITO -->

                    <a href="Carrito.html"
                       class="shop-access-cart"
                       aria-label="Mi carrito">

                        <span class="shop-cart-icon">

                            <i class="bi bi-bag"></i>

                        </span>

                        <div class="shop-access-text">

                            <small>Mi selección</small>

                            <strong>Carrito</strong>

                        </div>

                        <span id="shopCantidadCarrito"
                              class="shop-cart-counter">

                            —

                        </span>

                    </a>


                    <!-- CERRAR SESION -->

                    <button type="button"
                            class="shop-access-logout"
                            id="shopCerrarSesion"
                            aria-label="Cerrar sesión">

                        <i class="bi bi-box-arrow-right"></i>

                        <span>Cerrar sesión</span>

                    </button>

                </div>

            </div>


            <nav class="contenedor shop-navigation"
                 id="shopNavigation"
                 aria-label="Navegación comercial">

                ${navegacion}

            </nav>

        `;


        const buscador = document.getElementById(
            "shopBusqueda"
        );

        buscador.value = parametros.get("q") || "";


        const boton = document.getElementById(
            "shopMenuToggle"
        );

        const menu = document.getElementById(
            "shopNavigation"
        );


        function cerrarMenu() {

            menu.classList.remove("open");

            boton.setAttribute(
                "aria-expanded",
                "false"
            );

            boton.innerHTML =
                '<i class="bi bi-list"></i>';

        }


        boton.addEventListener("click", function () {

            const abierto = menu.classList.toggle("open");

            boton.setAttribute(
                "aria-expanded",
                String(abierto)
            );

            boton.innerHTML = abierto

                ? '<i class="bi bi-x-lg"></i>'

                : '<i class="bi bi-list"></i>';

        });


        document.addEventListener(
            "keydown",
            function (evento) {

                if (evento.key === "Escape") {

                    cerrarMenu();

                }

            }
        );

    }


    /* =========================================
       PIE DE PAGINA COMPARTIDO
    ========================================= */

    function generarFooter() {

        if (!footer) {
            return;
        }

        footer.className = "shop-footer";

        footer.innerHTML = `

            <div class="contenedor shop-footer-grid">

                <div>

                    <a href="Dashboard.html"
                       class="shop-footer-brand">

                        INKORA.

                    </a>

                    <p>

                        El espacio de quienes imaginan,
                        aprenden y crean.

                        Encuentra todo lo que necesitas
                        para hacer realidad tus ideas.

                    </p>

                </div>


                <div class="shop-footer-column">

                    <h3>Explorar</h3>

                    <a href="${rutaCatalogo}">
                        Todos los productos
                    </a>

                    <a href="Catalogo.html?coleccion=escolar">
                        Mundo escolar
                    </a>

                    <a href="Catalogo.html?coleccion=oficina">
                        Oficina
                    </a>

                    <a href="Catalogo.html?coleccion=creatividad">
                        Creatividad
                    </a>

                    <a href="Catalogo.html?coleccion=regalos">
                        Regalos y detalles
                    </a>

                </div>


                <div class="shop-footer-column">

                    <h3>Mi cuenta</h3>

                    <a href="Perfil.html">
                        Mi perfil
                    </a>

                    <a href="Carrito.html">
                        Mi carrito
                    </a>

                    <a href="${rutaHistorial}">
                        Mis compras
                    </a>

                    <a href="Ofertas.html">
                        Ofertas
                    </a>

                    <button type="button"
                            class="shop-footer-logout"
                            id="shopCerrarSesionFooter">

                        <i class="bi bi-box-arrow-right"></i>

                        Cerrar sesión

                    </button>

                </div>


                <div class="shop-footer-column">

                    <h3>INKORA</h3>

                    <a href="../Home/Index.html">
                        Sobre nosotros
                    </a>

                    <a href="../Home/Privacidad.html">
                        Política de privacidad
                    </a>

                    <a href="Perfil.html">
                        Configuración de cuenta
                    </a>

                </div>

            </div>


            <div class="contenedor shop-footer-bottom">

                <span>

                    © ${new Date().getFullYear()} INKORA.
                    Todos los derechos reservados.

                </span>

                <span>

                    <i class="bi bi-heart"></i>

                    Crea · Imprime · Inspira

                </span>

                <span>

                    <i class="bi bi-cash-coin"></i>

                    Pago contra entrega

                </span>

            </div>

        `;

    }


    /* =========================================
       CONTADOR REAL DEL CARRITO
    ========================================= */

    async function actualizarCarrito() {

        const contador = document.getElementById(
            "shopCantidadCarrito"
        );

        if (!contador) {
            return;
        }

        try {

            const respuesta = await fetch(

                "../../Modelo/gestionarCarrito.php",

                {
                    method: "GET",
                    credentials: "same-origin",
                    cache: "no-store"
                }

            );

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.success) {

                contador.textContent = "—";

                return;

            }

            const productos = Array.isArray(resultado.productos)

                ? resultado.productos

                : [];


            const cantidad = productos.reduce(
                (total, producto) => {

                    return total +
                        (Number(producto.cantidad) || 0);

                },
                0
            );


            contador.textContent =
                cantidad > 99 ? "99+" : cantidad;

            contador.hidden = false;


            const enlaceCarrito = document.querySelector(
                ".shop-access-cart"
            );

            enlaceCarrito?.setAttribute(

                "aria-label",

                "Mi carrito, " + cantidad + " unidades"

            );

        } catch (error) {

            contador.textContent = "—";

            console.error(

                "Error al actualizar carrito:",

                error.message

            );

        }

    }


    /* =========================================
       NOTIFICACIONES COMERCIALES
    ========================================= */

    let temporizadorToast;

    function mostrarNotificacion(mensaje) {

        document.querySelector(".shop-toast")?.remove();

        clearTimeout(temporizadorToast);


        const notificacion = document.createElement("div");

        notificacion.className = "shop-toast";

        notificacion.setAttribute(
            "aria-live",
            "polite"
        );


        const icono = document.createElement("i");

        icono.className = "bi bi-check-circle-fill";


        const texto = document.createElement("span");

        texto.textContent = mensaje;


        const enlace = document.createElement("a");

        enlace.href = "Carrito.html";

        enlace.textContent = "Ver carrito";


        notificacion.append(
            icono,
            texto,
            enlace
        );

        document.body.appendChild(notificacion);


        temporizadorToast = setTimeout(function () {

            notificacion.remove();

        }, 4000);

    }


    /* =========================================
       CONFIRMACION DE CIERRE DE SESION
    ========================================= */

    function configurarCerrarSesion() {

        const dialogo = document.createElement("dialog");

        dialogo.id = "shopDialogoSesion";

        dialogo.className = "shop-logout-dialog";

        dialogo.setAttribute(
            "aria-labelledby",
            "shopTituloSesion"
        );


        dialogo.innerHTML = `

            <div class="shop-logout-content">

                <div class="shop-logout-symbol">

                    <i class="bi bi-box-arrow-right"></i>

                </div>

                <span class="shop-kicker">

                    TU CUENTA INKORA

                </span>

                <h2 id="shopTituloSesion">

                    ¿Deseas cerrar sesión?

                </h2>

                <p>

                    Podrás volver a ingresar a tu cuenta
                    cuando quieras seguir comprando.

                </p>

                <p id="shopMensajeSesion"
                   class="shop-logout-error"
                   role="alert"></p>

                <div class="shop-logout-buttons">

                    <button type="button"
                            class="shop-logout-cancel"
                            id="shopCancelarSesion">

                        Seguir explorando

                    </button>

                    <button type="button"
                            class="shop-logout-confirm"
                            id="shopConfirmarSesion">

                        <i class="bi bi-box-arrow-right"></i>

                        Cerrar sesión

                    </button>

                </div>

            </div>

        `;

        document.body.appendChild(dialogo);


        const confirmar = document.getElementById(
            "shopConfirmarSesion"
        );

        const cancelar = document.getElementById(
            "shopCancelarSesion"
        );

        const mensaje = document.getElementById(
            "shopMensajeSesion"
        );


        let procesando = false;


        function abrirDialogo() {

            if (dialogo.open || procesando) {
                return;
            }

            mensaje.textContent = "";

            dialogo.showModal();

            cancelar.focus();

        }


        function cerrarDialogo() {

            if (!procesando) {

                dialogo.close();

            }

        }


        document.getElementById("shopCerrarSesion")

            ?.addEventListener("click", abrirDialogo);


        document.getElementById("shopCerrarSesionFooter")

            ?.addEventListener("click", abrirDialogo);


        cancelar.addEventListener(
            "click",
            cerrarDialogo
        );


        dialogo.addEventListener(
            "cancel",
            function (evento) {

                if (procesando) {

                    evento.preventDefault();

                }

            }
        );


        dialogo.addEventListener(
            "click",
            function (evento) {

                if (evento.target === dialogo) {

                    cerrarDialogo();

                }

            }
        );


        confirmar.addEventListener("click", async function () {

            if (procesando) {
                return;
            }

            procesando = true;

            confirmar.disabled = true;

            cancelar.disabled = true;

            mensaje.textContent = "";


            confirmar.innerHTML = `

                <i class="bi bi-arrow-repeat shop-logout-spinner"></i>

                Cerrando sesión...

            `;


            try {

                const respuesta = await fetch(

                    "../../Modelo/cerrarSesion.php",

                    {

                        method: "POST",

                        credentials: "same-origin",

                        cache: "no-store"

                    }

                );


                const resultado = await respuesta.json();


                if (!respuesta.ok || !resultado.success) {

                    throw new Error(

                        resultado.mensaje ||

                        "No fue posible cerrar la sesión."

                    );

                }


                window.location.replace(

                    "../Account/Login.html"

                );

            } catch (error) {

                mensaje.textContent = error.message;

                procesando = false;

                confirmar.disabled = false;

                cancelar.disabled = false;


                confirmar.innerHTML = `

                    <i class="bi bi-box-arrow-right"></i>

                    Cerrar sesión

                `;

            }

        });

    }


    /* =========================================
       CARRUSEL PRINCIPAL
    ========================================= */

    function configurarCarrusel() {

        const carrusel = document.getElementById(
            "shopCarrusel"
        );

        if (!carrusel) {
            return;
        }


        const diapositivas = Array.from(

            carrusel.querySelectorAll(".shop-slide")

        );


        const puntos = Array.from(

            carrusel.querySelectorAll(".shop-dot")

        );


        if (!diapositivas.length) {
            return;
        }


        let actual = 0;

        let intervalo = null;

        let pausado = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;


        const botonPausa = document.getElementById(
            "shopPausa"
        );


        function mostrar(indice) {

            actual = (

                indice + diapositivas.length

            ) % diapositivas.length;


            diapositivas.forEach((diapositiva, posicion) => {

                diapositiva.hidden = posicion !== actual;

            });


            puntos.forEach((punto, posicion) => {

                punto.classList.toggle(

                    "active",

                    posicion === actual

                );

                punto.setAttribute(

                    "aria-pressed",

                    String(posicion === actual)

                );

            });

        }


        function detener() {

            clearInterval(intervalo);

            intervalo = null;

        }


        function iniciar() {

            detener();

            if (pausado || document.hidden) {
                return;
            }

            intervalo = setInterval(function () {

                mostrar(actual + 1);

            }, 6500);

        }


        function actualizarBotonPausa() {

            if (!botonPausa) {
                return;
            }

            botonPausa.innerHTML = pausado

                ? '<i class="bi bi-play-fill"></i>'

                : '<i class="bi bi-pause-fill"></i>';


            botonPausa.setAttribute(

                "aria-label",

                pausado

                    ? "Reproducir carrusel"

                    : "Pausar carrusel"

            );

        }


        document.getElementById("shopAnterior")

            ?.addEventListener("click", function () {

                mostrar(actual - 1);

                iniciar();

            });


        document.getElementById("shopSiguiente")

            ?.addEventListener("click", function () {

                mostrar(actual + 1);

                iniciar();

            });


        botonPausa?.addEventListener("click", function () {

            pausado = !pausado;

            actualizarBotonPausa();

            iniciar();

        });


        puntos.forEach((punto, indice) => {

            punto.addEventListener("click", function () {

                mostrar(indice);

                iniciar();

            });

        });


        carrusel.addEventListener(
            "mouseenter",
            detener
        );

        carrusel.addEventListener(
            "mouseleave",
            iniciar
        );

        carrusel.addEventListener(
            "focusin",
            detener
        );


        carrusel.addEventListener("focusout", function (evento) {

            if (!carrusel.contains(evento.relatedTarget)) {

                iniciar();

            }

        });


        document.addEventListener(

            "visibilitychange",

            iniciar

        );


        mostrar(0);

        actualizarBotonPausa();

        iniciar();

    }


    /* =========================================
       MOSTRAR Y OCULTAR CONTRASEÑAS
    ========================================= */

    function configurarContrasenas() {

        document.querySelectorAll("[data-shop-password]")

            .forEach(boton => {

                boton.addEventListener("click", function () {

                    const campo = document.getElementById(

                        boton.dataset.shopPassword

                    );

                    if (!campo) {
                        return;
                    }


                    const mostrar =
                        campo.type === "password";


                    campo.type = mostrar

                        ? "text"

                        : "password";


                    boton.innerHTML = mostrar

                        ? '<i class="bi bi-eye-slash"></i>'

                        : '<i class="bi bi-eye"></i>';


                    boton.setAttribute(

                        "aria-label",

                        mostrar

                            ? "Ocultar contraseña"

                            : "Mostrar contraseña"

                    );

                });

            });

    }


    /* =========================================
       SINCRONIZAR CAMBIOS DEL CARRITO
    ========================================= */

    function observarCarrito() {

        const total = document.getElementById(
            "totalUnidades"
        );

        if (!total) {
            return;
        }


        const observador = new MutationObserver(

            actualizarCarrito

        );


        observador.observe(total, {

            childList: true,

            characterData: true,

            subtree: true

        });

    }


    /* =========================================
       CONSERVAR REDIRECCIONES CORREGIDAS
    ========================================= */

    function corregirEnlaces() {

        const carpetaCliente = new URL(

            "Catalogo.html",

            document.baseURI

        ).pathname.replace(/[^/]+$/, "");


        document.querySelectorAll("a[href]")

            .forEach(enlace => {

                const ruta = new URL(

                    enlace.getAttribute("href"),

                    document.baseURI

                );


                if (ruta.origin !== window.location.origin) {
                    return;
                }


                if (!ruta.pathname.startsWith(carpetaCliente)) {
                    return;
                }


                const archivo = ruta.pathname

                    .split("/")

                    .pop()

                    .toLowerCase();


                if (archivo === "catalogo.html") {

                    if (

                        !ruta.searchParams.has("coleccion") &&

                        !ruta.searchParams.has("proveedor")

                    ) {

                        ruta.searchParams.set(

                            "coleccion",

                            "todos"

                        );

                        enlace.href = ruta.href;

                    }

                }


                if (archivo === "historial.html") {

                    ruta.searchParams.set("v", "4");

                    enlace.href = ruta.href;

                }

            });

    }


    /* =========================================
       FUNCIONES COMPARTIDAS
    ========================================= */

    window.InkoraShop = {

        actualizarCarrito,

        mostrarNotificacion

    };


    /* =========================================
       INICIALIZAR EXPERIENCIA COMERCIAL
    ========================================= */

    generarEncabezado();

    generarFooter();

    corregirEnlaces();

    configurarCerrarSesion();

    configurarCarrusel();

    configurarContrasenas();

    observarCarrito();

    actualizarCarrito();


    window.addEventListener(

        "pageshow",

        actualizarCarrito

    );

})();