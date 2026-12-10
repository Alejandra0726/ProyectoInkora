(function () {

    "use strict";

    const menu = document.getElementById("menuVendedor");
    const encabezado = document.querySelector(".cliente-topbar");
    const contenido = document.querySelector(".cliente-content");

    if (!menu || !encabezado || !contenido) {
        return;
    }

    document.body.classList.add("inkora-vendedor");

    const paginaActual = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();

    const modulos = [
        {
            grupo: "JORNADA COMERCIAL",
            nombre: "Inicio",
            descripcion: "Resumen de operaciones",
            ruta: "Dashboard.html",
            icono: "bi-grid-1x2"
        },
        {
            grupo: "PUNTO DE VENTA",
            nombre: "Catálogo",
            descripcion: "Explorar productos",
            ruta: "Catalogo.html",
            icono: "bi-shop"
        },
        {
            grupo: "PUNTO DE VENTA",
            nombre: "Existencias",
            descripcion: "Disponibilidad de productos",
            ruta: "Stock.html",
            icono: "bi-boxes"
        },
        {
            grupo: "PUNTO DE VENTA",
            nombre: "Carrito de ventas",
            descripcion: "Registrar una venta",
            ruta: "Carrito.html",
            icono: "bi-cart3"
        },
        {
            grupo: "OPERACIONES",
            nombre: "Facturación",
            descripcion: "Comprobantes de venta",
            ruta: "Facturacion.html",
            icono: "bi-receipt"
        },
        {
            grupo: "OPERACIONES",
            nombre: "Reportes",
            descripcion: "Rendimiento comercial",
            ruta: "Reportes.html",
            icono: "bi-bar-chart-line"
        }
    ];

    const moduloActual = modulos.find(modulo =>
        modulo.ruta.toLowerCase() === paginaActual
    );

    // MENU LATERAL

    function generarMenu() {

        let grupoAnterior = "";

        const navegacion = modulos.map(modulo => {

            let grupo = "";

            if (grupoAnterior !== modulo.grupo) {

                grupo = `
                    <span class="iv-menu-label">
                        ${modulo.grupo}
                    </span>
                `;

                grupoAnterior = modulo.grupo;
            }

            const activo =
                modulo.ruta.toLowerCase() === paginaActual;

            return `
                ${grupo}

                <a href="${modulo.ruta}"
                   class="${activo ? "active" : ""}"
                   ${activo ? 'aria-current="page"' : ""}>

                    <span class="iv-menu-icon">
                        <i class="bi ${modulo.icono}"></i>
                    </span>

                    <div class="iv-menu-info">
                        <strong>${modulo.nombre}</strong>
                        <small>${modulo.descripcion}</small>
                    </div>

                    <i class="bi bi-chevron-right iv-menu-arrow"></i>

                </a>
            `;

        }).join("");

        menu.innerHTML = `

            <a href="Dashboard.html" class="iv-brand">

                <img src="../../Assets/img/logo-inkora.png"
                     alt="INKORA">

                <div>
                    <strong>INKORA.</strong>
                    <small>PUNTO DE VENTA</small>
                </div>

            </a>

            <div class="iv-workspace">

                <span class="iv-workspace-icon">
                    <i class="bi bi-shop-window"></i>
                </span>

                <div>
                    <small>ESPACIO COMERCIAL</small>
                    <strong>Mi jornada</strong>
                </div>

            </div>

            <a href="Catalogo.html" class="iv-new-sale">

                <i class="bi bi-plus-circle"></i>

                <span>Nueva venta</span>

                <i class="bi bi-arrow-up-right"></i>

            </a>

            <nav class="cliente-menu">
                ${navegacion}
            </nav>

            <div class="iv-sidebar-bottom">

                <button type="button" id="ivCerrarSesion">

                    <i class="bi bi-box-arrow-right"></i>

                    Cerrar sesión

                </button>

                <small>© ${new Date().getFullYear()} INKORA</small>

            </div>
        `;
    }

    // ENCABEZADO

    function generarEncabezado() {

        const tituloOriginal = encabezado.querySelector("strong");
        const usuarioOriginal = encabezado.querySelector("span");

        const titulo = tituloOriginal
            ? tituloOriginal.textContent
            : moduloActual?.nombre || "Punto de venta";

        encabezado.innerHTML = `

            <div class="iv-top-left">

                <button type="button"
                        id="ivToggleMenu"
                        class="iv-icon-button"
                        aria-label="Abrir o cerrar menú"
                        aria-controls="menuVendedor"
                        aria-expanded="true">

                    <i class="bi bi-list"></i>

                </button>

                <div>
                    <small>ESTACIÓN COMERCIAL</small>
                    <strong id="ivTitulo"></strong>
                </div>

            </div>

            <div class="iv-top-right">

                <div class="iv-date">

                    <i class="bi bi-calendar3"></i>

                    <span id="ivFecha"></span>

                </div>

                <button type="button"
                        id="ivCambiarTema"
                        class="iv-icon-button"
                        aria-label="Cambiar tema">

                    <i class="bi bi-moon-stars"></i>

                </button>

                <a href="Carrito.html"
                   class="iv-top-cart">

                    <i class="bi bi-cart3"></i>

                    <span>Carrito</span>

                </a>

                <div class="iv-user">

                    <span class="iv-user-avatar">

                        <i class="bi bi-person"></i>

                    </span>

                    <div id="ivUsuarioInfo">

                        <strong id="ivNombreVendedor">
                            Vendedor
                        </strong>

                        <small>Equipo comercial</small>

                    </div>

                </div>

            </div>
        `;

        document.getElementById("ivTitulo").textContent = titulo;

        if (usuarioOriginal) {

            const nombre = usuarioOriginal.textContent.trim();

            if (nombre) {
                document.getElementById(
                    "ivNombreVendedor"
                ).textContent = nombre;
            }
        }

        document.getElementById("ivFecha").textContent =
            new Intl.DateTimeFormat("es-CO", {
                day: "numeric",
                month: "long",
                year: "numeric"
            }).format(new Date());
    }

    // RUTA DE NAVEGACION

    function generarRuta() {

        const ruta = document.createElement("div");

        ruta.className = "iv-breadcrumb";

        ruta.innerHTML = `
            <a href="Dashboard.html">INKORA</a>
            <i class="bi bi-chevron-right"></i>
            <span>Punto de venta</span>
            <i class="bi bi-chevron-right"></i>
            <strong>${moduloActual?.nombre || "Inicio"}</strong>
        `;

        contenido.prepend(ruta);
    }

    // MENU RESPONSIVE

    function configurarMenu() {

        const boton = document.getElementById("ivToggleMenu");

        const pantallaMovil = window.matchMedia(
            "(max-width: 850px)"
        );

        const fondo = document.createElement("button");

        fondo.type = "button";
        fondo.className = "iv-overlay";
        fondo.setAttribute("aria-label", "Cerrar menú");

        document.body.appendChild(fondo);

        function sincronizarMenu() {

            const abierto = pantallaMovil.matches

                ? document.body.classList.contains("iv-menu-open")

                : !document.body.classList.contains("iv-menu-collapsed");

            boton.setAttribute("aria-expanded", String(abierto));

            menu.inert = !abierto;
        }

        boton.addEventListener("click", function () {

            if (pantallaMovil.matches) {

                document.body.classList.toggle("iv-menu-open");

            } else {

                document.body.classList.toggle("iv-menu-collapsed");

            }

            sincronizarMenu();
        });

        function cerrarMenu() {

            document.body.classList.remove("iv-menu-open");

            sincronizarMenu();
        }

        fondo.addEventListener("click", cerrarMenu);

        document.addEventListener("keydown", function (evento) {

            if (evento.key === "Escape") {
                cerrarMenu();
            }

        });

        pantallaMovil.addEventListener("change", cerrarMenu);

        sincronizarMenu();
    }

    // MODO CLARO Y OSCURO

    function configurarTema() {

        const boton = document.getElementById("ivCambiarTema");

        let tema = localStorage.getItem("inkora-vendedor-tema")
            || "light";

        function aplicarTema() {

            const oscuro = tema === "dark";

            document.body.classList.toggle("iv-dark", oscuro);

            boton.innerHTML = oscuro

                ? '<i class="bi bi-sun"></i>'

                : '<i class="bi bi-moon-stars"></i>';

            boton.setAttribute("aria-pressed", String(oscuro));
        }

        boton.addEventListener("click", function () {

            tema = tema === "dark" ? "light" : "dark";

            localStorage.setItem("inkora-vendedor-tema", tema);

            aplicarTema();
        });

        aplicarTema();
    }

    // ACCESOS RAPIDOS DEL DASHBOARD

    function generarAccesosRapidos() {

        if (paginaActual !== "dashboard.html") {
            return;
        }

        if (document.getElementById("ivAccesosRapidos")) {
            return;
        }

        const indicadores = document.querySelector(".venta-grid");

        if (!indicadores) {
            return;
        }

        const accesos = document.createElement("section");

        accesos.id = "ivAccesosRapidos";
        accesos.className = "cliente-card iv-quick-section";

        accesos.innerHTML = `

            <div class="iv-section-heading">

                <div>
                    <span>HERRAMIENTAS DE TRABAJO</span>
                    <h2>Operaciones rápidas</h2>
                </div>

                <i class="bi bi-lightning-charge"></i>

            </div>

            <div class="iv-quick-grid">

                <a href="Catalogo.html">

                    <span class="iv-quick-icon">
                        <i class="bi bi-shop"></i>
                    </span>

                    <div>
                        <strong>Explorar productos</strong>
                        <small>Encuentra artículos para vender</small>
                    </div>

                    <i class="bi bi-arrow-up-right"></i>

                </a>

                <a href="Carrito.html">

                    <span class="iv-quick-icon">
                        <i class="bi bi-cart3"></i>
                    </span>

                    <div>
                        <strong>Continuar venta</strong>
                        <small>Revisa la selección actual</small>
                    </div>

                    <i class="bi bi-arrow-up-right"></i>

                </a>

                <a href="Stock.html">

                    <span class="iv-quick-icon">
                        <i class="bi bi-boxes"></i>
                    </span>

                    <div>
                        <strong>Consultar stock</strong>
                        <small>Comprueba las existencias</small>
                    </div>

                    <i class="bi bi-arrow-up-right"></i>

                </a>

                <a href="Facturacion.html">

                    <span class="iv-quick-icon">
                        <i class="bi bi-receipt"></i>
                    </span>

                    <div>
                        <strong>Consultar facturas</strong>
                        <small>Revisa los comprobantes</small>
                    </div>

                    <i class="bi bi-arrow-up-right"></i>

                </a>

            </div>
        `;

        indicadores.after(accesos);
    }

    // CIERRE REAL DE SESION

    function configurarCerrarSesion() {

        const dialogo = document.createElement("dialog");

        dialogo.className = "iv-dialog";

        dialogo.setAttribute(
            "aria-labelledby",
            "ivTituloCerrarSesion"
        );

        dialogo.innerHTML = `

            <div class="iv-dialog-content">

                <div class="iv-dialog-icon">

                    <i class="bi bi-box-arrow-right"></i>

                </div>

                <h2 id="ivTituloCerrarSesion">
                    ¿Finalizar sesión?
                </h2>

                <p>
                    Puedes volver a ingresar cuando necesites
                    continuar tu jornada comercial.
                </p>

                <p id="ivMensajeSesion" role="alert"></p>

                <div class="iv-dialog-actions">

                    <button type="button"
                            id="ivCancelarSesion"
                            class="cliente-btn secondary">

                        Continuar trabajando

                    </button>

                    <button type="button"
                            id="ivConfirmarSesion"
                            class="cliente-btn iv-danger">

                        Cerrar sesión

                    </button>

                </div>

            </div>
        `;

        document.body.appendChild(dialogo);

        const confirmar = document.getElementById(
            "ivConfirmarSesion"
        );

        const cancelar = document.getElementById(
            "ivCancelarSesion"
        );

        const mensaje = document.getElementById(
            "ivMensajeSesion"
        );

        document.getElementById("ivCerrarSesion")
            .addEventListener("click", function () {

                mensaje.textContent = "";

                dialogo.showModal();

                cancelar.focus();

            });

        cancelar.addEventListener("click", function () {

            dialogo.close();

        });

        dialogo.addEventListener("cancel", function (evento) {

            if (confirmar.disabled) {
                evento.preventDefault();
            }

        });

        confirmar.addEventListener("click", async function () {

            confirmar.disabled = true;
            cancelar.disabled = true;

            confirmar.textContent = "Cerrando sesión...";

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
                        "No fue posible cerrar sesión"
                    );
                }

                window.location.replace(
                    "../Account/Login.html"
                );

            } catch (error) {

                mensaje.textContent = error.message;

                confirmar.disabled = false;
                cancelar.disabled = false;

                confirmar.textContent = "Cerrar sesión";
            }

        });

    }

    // IDENTIFICAR LAS VISTAS DE DEMOSTRACION

    function identificarDemostracion() {

        const nota = document.querySelector(".demo-note");

        if (!nota) {
            return;
        }

        const aviso = document.createElement("div");

        aviso.className = "iv-demo-notice";

        aviso.innerHTML = `
            <i class="bi bi-info-circle"></i>
            <span>
                Vista de demostración. Los datos ilustrativos
                no corresponden a operaciones reales.
            </span>
        `;

        const ruta = contenido.querySelector(".iv-breadcrumb");

        ruta.after(aviso);
    }

    // INICIALIZAR

    generarMenu();
    generarEncabezado();
    generarRuta();
    configurarMenu();
    configurarTema();
    generarAccesosRapidos();
    configurarCerrarSesion();
    identificarDemostracion();

})();