(function () {

    "use strict";

    const menu = document.getElementById("menuProveedor");

    if (!menu) {
        return;
    }

    const cuerpo = document.body;

    const paginaActual = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();


    /* ==========================================
       MARCAS DE LOS PROVEEDORES
    ========================================== */

    const marcasProveedores = {

        kores: {
            logo: "../../Assets/img/proveedores/kores.png",
            color: "#b51e35",
            fondo: "#fbeef0"
        },

        offiesco: {
            logo: "../../Assets/img/proveedores/offiesco.png",
            color: "#0055a5",
            fondo: "#eaf2fc"
        }

    };


    /* ==========================================
       MODULOS DEL PROVEEDOR
    ========================================== */

    const modulos = [

        {
            grupo: "ESPACIO DE TRABAJO",
            pagina: "Dashboard.html",
            icono: "bi-grid-1x2",
            texto: "Resumen general"
        },

        {
            grupo: "GESTIÓN COMERCIAL",
            pagina: "Productos.html",
            icono: "bi-box-seam",
            texto: "Mis productos"
        },

        {
            pagina: "CrearProducto.html",
            icono: "bi-plus-square",
            texto: "Registrar producto"
        },

        {
            pagina: "StockBajo.html",
            icono: "bi-boxes",
            texto: "Control de stock"
        },

        {
            pagina: "Precios.html",
            icono: "bi-tags",
            texto: "Gestión de precios"
        },

        {
            grupo: "REPOSICIÓN",
            pagina: "Solicitudes.html",
            icono: "bi-clipboard-check",
            texto: "Mis solicitudes"
        },

        {
            pagina: "NuevaSolicitud.html",
            icono: "bi-file-earmark-plus",
            texto: "Nueva solicitud"
        }

    ];


    /* ==========================================
       CARGAR CSS COMPARTIDO
    ========================================== */

    function cargarEstilos() {

        const estilos = Array.from(
            document.querySelectorAll(
                'link[rel="stylesheet"]'
            )
        );

        const existente = estilos.find(estilo =>
            estilo.href.includes("proveedor-premium.css")
        );

        const ruta =
            "../../Assets/css/proveedor-premium.css?v=14";

        if (existente) {

            existente.href = ruta;

            document.head.appendChild(existente);

        } else {

            const enlace = document.createElement("link");

            enlace.rel = "stylesheet";
            enlace.href = ruta;

            document.head.appendChild(enlace);

        }

    }


    /* ==========================================
       GENERAR ENCABEZADO
    ========================================== */

    function generarEncabezado() {

        const encabezadoActual =
            document.querySelector(".ip-header");

        if (encabezadoActual) {

            const nombreExistente =
                document.getElementById("nombreProveedor");

            const nombreEncabezado =
                encabezadoActual.querySelector(
                    ".ip-account-info strong"
                );

            const avatar =
                encabezadoActual.querySelector(".ip-avatar");

            if (!nombreExistente && nombreEncabezado) {

                nombreEncabezado.id = "nombreProveedor";

            }

            if (nombreEncabezado) {

                nombreEncabezado.setAttribute(
                    "data-nombre-proveedor",
                    ""
                );

            }

            if (avatar) {

                avatar.id = "logoProveedorHeader";

            }

            return;

        }


        const encabezado = document.createElement("header");

        encabezado.className = "ip-header";

        const existeNombreProveedor =
            document.getElementById("nombreProveedor");


        encabezado.innerHTML = `

            <div class="ip-header-left">

                <button type="button"
                        id="toggleMenuProveedor"
                        class="ip-icon-button"
                        aria-label="Mostrar u ocultar menú"
                        aria-controls="menuProveedor"
                        aria-expanded="true">

                    <i class="bi bi-list"></i>

                </button>

                <a href="Dashboard.html"
                   class="ip-logo">

                    <img src="../../Assets/img/logo-inkora.png"
                         alt="INKORA">

                    <div>

                        <strong>INKORA</strong>

                        <span>Crea, imprime, inspira.</span>

                    </div>

                </a>

            </div>


            <div class="ip-header-center">

                <strong>INKORA</strong>

                <i class="bi bi-chevron-right"></i>

                <span>Portal de proveedores</span>

            </div>


            <div class="ip-header-right">

                <span id="fechaActualProveedor"
                      class="ip-fecha">
                </span>

                <div class="ip-header-separator"></div>

                <div class="ip-account">

                    <div class="ip-avatar"
                         id="logoProveedorHeader">

                        <i class="bi bi-building"></i>

                    </div>

                    <div class="ip-account-info">

                        <strong
                            ${existeNombreProveedor
                                ? ""
                                : 'id="nombreProveedor"'}
                            data-nombre-proveedor>

                            Proveedor

                        </strong>

                        <small>Aliado comercial</small>

                    </div>

                </div>

            </div>

        `;

        cuerpo.prepend(encabezado);

    }


    /* ==========================================
       ADAPTAR LAS VISTAS
    ========================================== */

    function adaptarVista() {

        cuerpo.classList.add("ip-body");

        const distribucion = menu.closest(
            ".ip-layout, .panel-layout, .nuevo-panel"
        );

        if (!distribucion) {
            return;
        }

        distribucion.classList.remove(
            "panel-layout",
            "nuevo-panel"
        );

        distribucion.classList.add("ip-layout");

        menu.classList.remove(
            "panel-sidebar",
            "nuevo-sidebar"
        );

        menu.classList.add("ip-sidebar");

        const principal =
            distribucion.querySelector("main");

        if (!principal) {
            return;
        }

        principal.classList.remove(
            "panel-main",
            "nuevo-panel-main"
        );

        principal.classList.add("ip-main");


        principal.querySelectorAll(".panel-topbar")
            .forEach(encabezado => {

                encabezado.hidden = true;

            });


        const contenido = principal.querySelector(
            ".panel-content, .ip-content"
        );

        if (contenido) {

            contenido.classList.add("ip-content");

        }


        principal.querySelectorAll(".panel-heading")
            .forEach(titulo => {

                titulo.classList.add("ip-page-heading");

                const etiqueta = titulo.querySelector(
                    ":scope > span"
                );

                if (etiqueta) {

                    etiqueta.classList.add("ip-eyebrow");

                }

            });


        principal.querySelectorAll(".panel-card")
            .forEach(tarjeta => {

                tarjeta.classList.add("ip-card");

            });


        principal.querySelectorAll(".panel-table")
            .forEach(tabla => {

                tabla.classList.add("ip-table");

            });


        principal.querySelectorAll(".table-container")
            .forEach(contenedor => {

                contenedor.classList.add(
                    "ip-table-container"
                );

            });


        principal.querySelectorAll(".panel-btn")
            .forEach(boton => {

                boton.classList.add("ip-button");

                if (
                    boton.classList.contains("secondary") ||
                    boton.classList.contains("btn-secondary") ||
                    boton.classList.contains("ip-secondary")
                ) {

                    boton.classList.add("ip-secondary");

                    boton.classList.remove("ip-primary");

                } else {

                    boton.classList.add("ip-primary");

                }

            });


        principal.querySelectorAll(".panel-footer")
            .forEach(pie => {

                pie.classList.add("ip-footer");

            });

    }


    /* ==========================================
       GENERAR MENU LATERAL
    ========================================== */

    function generarMenu() {

        const enlaces = modulos.map(modulo => {

            const activo =

                modulo.pagina.toLowerCase() === paginaActual ||

                (
                    paginaActual === "editarproducto.html" &&
                    modulo.pagina === "Productos.html"
                );

            return `

                ${modulo.grupo

                    ? `<span class="ip-navigation-label">
                           ${modulo.grupo}
                       </span>`

                    : ""

                }

                <a href="${modulo.pagina}"
                   class="ip-nav-link ${activo ? "active" : ""}"
                   ${activo ? 'aria-current="page"' : ""}>

                    <i class="bi ${modulo.icono}"></i>

                    <span>${modulo.texto}</span>

                </a>

            `;

        }).join("");


        menu.className = "ip-sidebar";

        menu.innerHTML = `

            <div class="ip-company">

                <div class="ip-company-logo"
                     id="logoProveedorContenedor">

                    <i class="bi bi-building"></i>

                </div>

                <div class="ip-company-info">

                    <strong id="marcaProveedor"
                            data-nombre-proveedor>

                        Proveedor

                    </strong>

                    <small>Espacio empresarial</small>

                </div>

            </div>


            <nav class="ip-navigation"
                 aria-label="Navegación del proveedor">

                ${enlaces}

            </nav>


            <div class="ip-sidebar-bottom">

                <a href="../Account/Login.html"
                   class="ip-nav-link ip-exit">

                    <i class="bi bi-box-arrow-right"></i>

                    <span>Volver al acceso</span>

                </a>

                <small class="ip-sidebar-copyright">

                    © ${new Date().getFullYear()} INKORA

                </small>

            </div>

        `;

    }


    /* ==========================================
       RUTA DE NAVEGACION
    ========================================== */

    function generarRutaNavegacion() {

        const contenido =
            document.querySelector(".ip-content");

        if (
            !contenido ||
            contenido.querySelector(".ip-breadcrumb")
        ) {
            return;
        }

        const modulo = modulos.find(elemento =>

            elemento.pagina.toLowerCase() === paginaActual

        );

        const nombrePagina = modulo

            ? modulo.texto

            : paginaActual === "editarproducto.html"

                ? "Editar producto"

                : document.title.split("|")[0].trim();


        const ruta = document.createElement("div");

        ruta.className = "ip-breadcrumb";

        const enlace = document.createElement("a");

        enlace.href = "Dashboard.html";

        enlace.textContent = "Portal de proveedores";

        const icono = document.createElement("i");

        icono.className = "bi bi-chevron-right";

        const nombre = document.createElement("span");

        nombre.textContent = nombrePagina;

        ruta.append(
            enlace,
            icono,
            nombre
        );

        contenido.prepend(ruta);

    }


    /* ==========================================
       ACTUALIZAR TEXTOS
    ========================================== */

    function actualizarTexto(id, texto) {

        const elemento =
            document.getElementById(id);

        if (elemento) {

            elemento.textContent = texto;

        }

    }


    /* ==========================================
       SINCRONIZAR NOMBRE DEL PROVEEDOR
       FUNCION CORREGIDA
    ========================================== */

    function sincronizarNombreProveedor() {

        const nombreOriginal =
            document.getElementById("nombreProveedor");

        const nombreEncabezado =
            document.querySelector(
                ".ip-header .ip-account-info strong"
            );

        if (
            !nombreOriginal ||
            !nombreEncabezado ||
            nombreOriginal === nombreEncabezado
        ) {
            return;
        }

        function actualizarNombre() {

            const nombre =
                nombreOriginal.textContent.trim();

            if (nombre) {

                nombreEncabezado.textContent = nombre;

                actualizarTexto("marcaProveedor", nombre);

            }

        }

        const observador = new MutationObserver(
            actualizarNombre
        );

        observador.observe(nombreOriginal, {

            childList: true,
            characterData: true,
            subtree: true

        });

        actualizarNombre();

    }


    /* ==========================================
       NORMALIZAR NOMBRE DE LA MARCA
    ========================================== */

    function normalizarMarca(nombre) {

        return String(nombre || "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .replace(/[^a-z0-9]/g, "");

    }


    /* ==========================================
       IDENTIFICAR MARCA DEL PROVEEDOR
    ========================================== */

    function obtenerConfiguracionMarca(nombre) {

        const marca = normalizarMarca(nombre);


        const nombresKores = [

            "kores",
            "korescolombia",
            "korescolombiasas",
            "koressas"

        ];


        const nombresOffiesco = [

            "offiesco",
            "offiescosas",
            "offiescoltda",
            "offiescosa",
            "offiesco1995",
            "offiessco"

        ];


        if (nombresKores.includes(marca)) {

            return marcasProveedores.kores;

        }


        if (nombresOffiesco.includes(marca)) {

            return marcasProveedores.offiesco;

        }


        return {

            logo: null,

            color: "#245c9f",

            fondo: "#eaf2fb"

        };

    }


    /* ==========================================
       ICONO PARA OTROS PROVEEDORES
    ========================================== */

    function mostrarIconoEmpresa(contenedor) {

        if (!contenedor) {
            return;
        }

        contenedor.classList.remove(
            "ip-logo-empresa",
            "ip-avatar-empresa"
        );

        contenedor.removeAttribute("style");

        contenedor.innerHTML =
            '<i class="bi bi-building"></i>';

    }


    /* ==========================================
       ESTILOS DEL LOGOTIPO SUPERIOR
    ========================================== */

    function configurarLogoSuperior(contenedor) {

        const estilos = {

            "display": "flex",

            "align-items": "center",

            "justify-content": "center",

            "width": "clamp(65px, 8vw, 110px)",

            "min-width": "65px",

            "max-width": "110px",

            "height": "42px",

            "min-height": "42px",

            "padding": "0",

            "margin": "0",

            "background": "transparent",

            "border": "none",

            "border-radius": "0",

            "box-shadow": "none",

            "overflow": "hidden",

            "flex-shrink": "0"

        };

        Object.entries(estilos)
            .forEach(([propiedad, valor]) => {

                contenedor.style.setProperty(

                    propiedad,

                    valor,

                    "important"

                );

            });

    }


    /* ==========================================
       CARGAR IMAGEN CORPORATIVA
    ========================================== */

    function aplicarLogo(
        contenedor,
        configuracion,
        nombre,
        claseLogo
    ) {

        if (!contenedor) {
            return;
        }

        if (!configuracion.logo) {

            mostrarIconoEmpresa(contenedor);

            return;

        }


        const imagen = document.createElement("img");

        imagen.alt = "Logotipo de " + nombre;


        imagen.addEventListener("load", function () {

            contenedor.classList.add(claseLogo);

            contenedor.replaceChildren(imagen);

            if (claseLogo === "ip-avatar-empresa") {

                configurarLogoSuperior(contenedor);

            }


            const estilosImagen = {

                "display": "block",

                "width": "100%",

                "height": "100%",

                "max-width": "none",

                "max-height": "none",

                "padding": "0",

                "margin": "0",

                "border": "none",

                "border-radius": "0",

                "object-fit": "contain",

                "object-position": "center"

            };


            Object.entries(estilosImagen)
                .forEach(([propiedad, valor]) => {

                    imagen.style.setProperty(

                        propiedad,

                        valor,

                        "important"

                    );

                });

        });


        imagen.addEventListener("error", function () {

            mostrarIconoEmpresa(contenedor);

            console.error(

                "No se pudo cargar el logo:",

                configuracion.logo

            );

        });


        imagen.src = configuracion.logo;

    }


    /* ==========================================
       CARGAR LOGOS LATERAL Y SUPERIOR
    ========================================== */

    function cargarLogoProveedor(nombre) {

        const configuracion =
            obtenerConfiguracionMarca(nombre);


        const logoLateral = document.getElementById(
            "logoProveedorContenedor"
        );


        aplicarLogo(

            logoLateral,

            configuracion,

            nombre,

            "ip-logo-empresa"

        );


        const logoHeader =

            document.getElementById("logoProveedorHeader") ||

            document.querySelector(".ip-header .ip-avatar");


        if (logoHeader) {

            logoHeader.id = "logoProveedorHeader";

        }


        aplicarLogo(

            logoHeader,

            configuracion,

            nombre,

            "ip-avatar-empresa"

        );

    }


    /* ==========================================
       COLORES CORPORATIVOS
    ========================================== */

    function aplicarColoresProveedor(nombre) {

        const configuracion =
            obtenerConfiguracionMarca(nombre);


        document.documentElement.style.setProperty(

            "--ip-accent",

            configuracion.color

        );


        document.documentElement.style.setProperty(

            "--ip-accent-light",

            configuracion.fondo

        );

    }


    /* ==========================================
       ACTUALIZAR IDENTIDAD VISUAL
    ========================================== */

    function actualizarIdentidad(proveedor) {

        const nombre =

            typeof proveedor === "string"

                ? proveedor

                : proveedor?.nombre;


        if (!nombre) {

            console.error(
                "No se recibió el nombre del proveedor"
            );

            return;

        }


        document.querySelectorAll(
            "[data-nombre-proveedor]"
        ).forEach(elemento => {

            elemento.textContent = nombre;

        });


        actualizarTexto(

            "marcaProveedor",

            nombre

        );


        actualizarTexto(

            "nombreProveedor",

            nombre

        );


        actualizarTexto(

            "bienvenidaProveedor",

            "Bienvenido, " + nombre

        );


        aplicarColoresProveedor(nombre);

        cargarLogoProveedor(nombre);


        console.log("Proveedor autenticado:", nombre);

        console.log(
            "Marca identificada:",
            normalizarMarca(nombre)
        );

        console.log(
            "Configuración de marca:",
            obtenerConfiguracionMarca(nombre)
        );

    }


    /* ==========================================
       CONSULTAR PROVEEDOR AUTENTICADO
    ========================================== */

    async function cargarIdentidadProveedor() {

        try {

            const respuesta = await fetch(

                "../../Modelo/gestionarProductos.php?filtro=proveedor",

                {

                    method: "GET",

                    credentials: "same-origin",

                    cache: "no-store"

                }

            );


            if (respuesta.status === 401) {

                window.location.href =
                    "../Account/Login.html";

                return;

            }


            if (respuesta.status === 403) {

                window.location.href =
                    "../Account/AccesoDenegado.html";

                return;

            }


            const resultado = await respuesta.json();


            if (!respuesta.ok || !resultado.success) {

                throw new Error(

                    resultado.mensaje ||

                    "Error al consultar proveedor"

                );

            }


            const proveedor =

                typeof resultado.proveedor === "string"

                    ? {
                        nombre: resultado.proveedor
                    }

                    : resultado.proveedor;


            if (!proveedor?.nombre) {

                throw new Error(
                    "Proveedor no encontrado"
                );

            }


            /* COMPONENTES DEL DASHBOARD */

            if (

                window.InkoraProveedorVisual &&

                typeof window.InkoraProveedorVisual.actualizar === "function"

            ) {

                try {

                    window.InkoraProveedorVisual.actualizar({

                        proveedor: proveedor

                    });

                } catch (errorVisual) {

                    console.error(

                        "Error visual:",

                        errorVisual.message

                    );

                }

            }


            actualizarIdentidad(proveedor);


        } catch (error) {

            console.error(

                "Error al cargar proveedor:",

                error.message

            );

        }

    }


    /* ==========================================
       MENU ADAPTABLE
    ========================================== */

    function configurarMenu(encabezadoExistia) {

        if (

            encabezadoExistia &&

            window.InkoraProveedorVisual

        ) {

            return;

        }


        const boton = document.getElementById(
            "toggleMenuProveedor"
        );


        let overlay = document.getElementById(
            "overlayProveedor"
        );


        if (!overlay) {

            overlay = document.createElement("div");

            overlay.id = "overlayProveedor";

            overlay.className = "ip-overlay";

            overlay.hidden = true;

            cuerpo.appendChild(overlay);

        }


        const movil = window.matchMedia(
            "(max-width: 850px)"
        );


        function actualizarMenu() {

            const abierto = movil.matches

                ? cuerpo.classList.contains("ip-menu-movil")

                : !cuerpo.classList.contains("ip-menu-cerrado");


            boton?.setAttribute(

                "aria-expanded",

                String(abierto)

            );


            menu.inert = !abierto;


            overlay.hidden = !(

                movil.matches && abierto

            );

        }


        function cerrarMenu() {

            cuerpo.classList.remove(
                "ip-menu-movil"
            );

            actualizarMenu();

        }


        boton?.addEventListener("click", function () {

            if (movil.matches) {

                cuerpo.classList.toggle(
                    "ip-menu-movil"
                );

            } else {

                cuerpo.classList.toggle(
                    "ip-menu-cerrado"
                );

            }

            actualizarMenu();

        });


        overlay.addEventListener(

            "click",

            cerrarMenu

        );


        movil.addEventListener(

            "change",

            cerrarMenu

        );


        menu.addEventListener("click", function (evento) {

            if (

                movil.matches &&

                evento.target.closest("a")

            ) {

                cerrarMenu();

            }

        });


        document.addEventListener("keydown", function (evento) {

            if (

                evento.key === "Escape" &&

                cuerpo.classList.contains("ip-menu-movil")

            ) {

                cerrarMenu();

                boton?.focus();

            }

        });


        actualizarMenu();

    }


    /* ==========================================
       MOSTRAR FECHA
    ========================================== */

    function mostrarFecha() {

        const fecha = new Intl.DateTimeFormat("es-CO", {

            day: "numeric",

            month: "long",

            year: "numeric"

        }).format(new Date());


        actualizarTexto(

            "fechaActualProveedor",

            fecha

        );

    }


    /* ==========================================
       INICIALIZAR PORTAL
    ========================================== */

    const encabezadoExistia = Boolean(

        document.querySelector(".ip-header")

    );


    cargarEstilos();

    adaptarVista();

    generarEncabezado();

    generarMenu();

    generarRutaNavegacion();

    sincronizarNombreProveedor();

    configurarMenu(encabezadoExistia);

    mostrarFecha();

    cargarIdentidadProveedor();

})();