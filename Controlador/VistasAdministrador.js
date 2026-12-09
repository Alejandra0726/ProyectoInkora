(function () {

    "use strict";

    const cuerpo = document.body;

    const menu = document.getElementById("menuAdministrador");

    const encabezado = document.querySelector(".panel-topbar");

    const contenido = document.querySelector(".panel-content");

    if (
        !cuerpo.classList.contains("administrador") ||
        !menu ||
        !encabezado ||
        !contenido
    ) {
        return;
    }

    const paginaActual = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();


    const modulos = [

        {
            grupo: "DIRECCIÓN",
            pagina: "Index.html",
            icono: "bi-grid-1x2",
            texto: "Centro de control",
            descripcion: "Indicadores y rendimiento",
            numero: "01"
        },

        {
            grupo: "OPERACIONES",
            pagina: "Ventas.html",
            icono: "bi-bar-chart-line",
            texto: "Ventas",
            descripcion: "Análisis comercial",
            numero: "02"
        },

        {
            pagina: "Inventario.html",
            icono: "bi-boxes",
            texto: "Inventario",
            descripcion: "Control de existencias",
            numero: "03"
        },

        {
            pagina: "Solicitudes.html",
            icono: "bi-clipboard-check",
            texto: "Reposición",
            descripcion: "Solicitudes de proveedores",
            numero: "04"
        },

        {
            grupo: "ORGANIZACIÓN",
            pagina: "Usuarios.html",
            icono: "bi-people",
            texto: "Usuarios",
            descripcion: "Administración de cuentas",
            numero: "05"
        },

        {
            pagina: "Proveedores.html",
            icono: "bi-buildings",
            texto: "Proveedores",
            descripcion: "Alianzas empresariales",
            numero: "06"
        },

        {
            pagina: "Vendedores.html",
            icono: "bi-person-badge",
            texto: "Vendedores",
            descripcion: "Equipo comercial",
            numero: "07"
        },

        {
            grupo: "CONFIGURACIÓN",
            pagina: "Perfil.html",
            icono: "bi-fingerprint",
            texto: "Mi identidad",
            descripcion: "Perfil y seguridad",
            numero: "08"
        }

    ];


    function cargarEstilo(nombre, ruta) {

        const existente = Array.from(
            document.querySelectorAll('link[rel="stylesheet"]')
        ).find(enlace => enlace.href.includes(nombre));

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


    function cargarEstilos() {

        cargarEstilo(
            "admin-control.css",
            "../../Assets/css/admin-control.css?v=4"
        );

        cargarEstilo(
            "admin-studio.css",
            "../../Assets/css/admin-studio.css?v=1"
        );

    }


    function esActivo(pagina) {

        if (pagina.toLowerCase() === paginaActual) {

            return true;

        }

        return pagina === "Usuarios.html" && [

            "crearusuario.html",
            "editarusarios.html",
            "editarusuarios.html"

        ].includes(paginaActual);

    }


    function generarMenu() {

        const enlaces = modulos.map(modulo => {

            const activo = esActivo(modulo.pagina);

            return `

                ${modulo.grupo

                    ? `<div class="control-nav-label">
                           ${modulo.grupo}
                       </div>`

                    : ""

                }

                <a href="${modulo.pagina}"
                   class="${activo ? "active" : ""}"
                   ${activo ? 'aria-current="page"' : ""}>

                    <i class="bi ${modulo.icono}"></i>

                    <div class="studio-nav-information">

                        <strong>${modulo.texto}</strong>

                        <small>${modulo.descripcion}</small>

                    </div>

                    <span class="studio-nav-number">
                        ${modulo.numero}
                    </span>

                </a>

            `;

        }).join("");


        menu.innerHTML = `

            <a href="Index.html"
               class="admin-marca studio-brand">

                <div class="control-brand-logo">

                    <img src="../../Assets/img/logo-inkora.png"
                         alt="INKORA">

                </div>

                <div>

                    <strong>INKORA.</strong>

                    <small>STUDIO / 01</small>

                </div>

            </a>


            <div class="studio-workspace">

                <div>

                    <span>EXECUTIVE WORKSPACE</span>

                    <strong>Dirección general</strong>

                </div>

                <i class="bi bi-command"></i>

            </div>


            <button type="button"
                    id="studioAbrirBuscador"
                    class="studio-search-button">

                <i class="bi bi-search"></i>

                <span>Buscar módulo</span>

                <kbd>Ctrl K</kbd>

            </button>


            <nav class="admin-menu"
                 aria-label="Navegación administrativa">

                ${enlaces}

            </nav>


            <div class="control-sidebar-bottom">

                <div class="studio-sidebar-edition">

                    <i class="bi bi-shield-check"></i>

                    <div>

                        <strong>Executive Edition</strong>

                        <small>INKORA Business</small>

                    </div>

                </div>

                <a href="../Account/Login.html"
                   class="control-exit">

                    <i class="bi bi-box-arrow-right"></i>

                    Volver al acceso

                </a>

                <small class="control-copyright">

                    © ${new Date().getFullYear()} INKORA

                </small>

            </div>

        `;

    }


    function generarEncabezado() {

        const titulo = encabezado.querySelector(":scope > strong");

        const cuenta = Array.from(
            encabezado.children
        ).find(elemento => elemento.tagName === "SPAN");


        const izquierda = document.createElement("div");

        izquierda.className = "control-top-left";


        const boton = document.createElement("button");

        boton.type = "button";

        boton.id = "toggleMenuAdministrador";

        boton.className = "control-toggle";

        boton.setAttribute(
            "aria-label",
            "Mostrar u ocultar menú"
        );

        boton.setAttribute(
            "aria-controls",
            "menuAdministrador"
        );

        boton.innerHTML = '<i class="bi bi-list"></i>';


        izquierda.appendChild(boton);

        if (titulo) {

            izquierda.appendChild(titulo);

        }


        const derecha = document.createElement("div");

        derecha.className = "control-top-right";


        const fecha = document.createElement("div");

        fecha.className = "control-header-date";

        const textoFecha = new Intl.DateTimeFormat("es-CO", {

            day: "numeric",
            month: "long",
            year: "numeric"

        }).format(new Date());

        fecha.innerHTML = '<i class="bi bi-calendar3"></i>';

        const fechaTexto = document.createElement("span");

        fechaTexto.textContent = textoFecha;

        fecha.appendChild(fechaTexto);

        derecha.appendChild(fecha);


        const tema = document.createElement("button");

        tema.type = "button";

        tema.id = "studioCambiarTema";

        tema.className = "studio-theme-toggle";

        tema.setAttribute(
            "aria-label",
            "Cambiar apariencia"
        );

        tema.innerHTML = '<i class="bi bi-moon-stars"></i>';

        derecha.appendChild(tema);


        const separador = document.createElement("div");

        separador.className = "control-header-separator";

        derecha.appendChild(separador);


        const perfil = document.createElement("div");

        perfil.className = "control-header-account";


        const avatar = document.createElement("a");

        avatar.href = "Perfil.html";

        avatar.className = "studio-header-avatar";

        avatar.setAttribute("aria-label", "Mi perfil");

        avatar.innerHTML = '<i class="bi bi-person"></i>';


        const informacion = document.createElement("div");

        informacion.className = "control-account-info";

        if (cuenta) {

            cuenta.querySelector(":scope > i")?.remove();

            informacion.appendChild(cuenta);

        } else {

            const nombre = document.createElement("span");

            nombre.textContent = "Administrador";

            informacion.appendChild(nombre);

        }


        const rol = document.createElement("small");

        rol.textContent = "Dirección administrativa";


        informacion.appendChild(rol);

        perfil.append(avatar, informacion);

        derecha.appendChild(perfil);

        encabezado.prepend(izquierda);

        encabezado.appendChild(derecha);

    }


    function generarRuta() {

        if (contenido.querySelector(".control-breadcrumb")) {

            return;

        }

        const modulo = modulos.find(elemento =>
            esActivo(elemento.pagina)
        );

        const ruta = document.createElement("div");

        ruta.className = "control-breadcrumb";

        const enlace = document.createElement("a");

        enlace.href = "Index.html";

        enlace.textContent = "INKORA / Studio";

        const separador = document.createElement("span");

        separador.textContent = "/";

        const actual = document.createElement("strong");

        actual.textContent = modulo?.texto || "Administración";

        ruta.append(enlace, separador, actual);

        contenido.prepend(ruta);

    }


    function configurarMenu() {

        const boton = document.getElementById(
            "toggleMenuAdministrador"
        );

        if (!boton) {
            return;
        }

        const movil = window.matchMedia(
            "(max-width: 900px)"
        );

        const overlay = document.createElement("button");

        overlay.type = "button";

        overlay.className = "control-overlay";

        overlay.hidden = true;

        overlay.setAttribute("aria-label", "Cerrar menú");

        cuerpo.appendChild(overlay);


        function actualizar() {

            const abierto = movil.matches

                ? cuerpo.classList.contains("control-open")

                : !cuerpo.classList.contains("control-collapsed");

            boton.setAttribute(
                "aria-expanded",
                String(abierto)
            );

            menu.inert = !abierto;

            overlay.hidden = !(movil.matches && abierto);

        }


        function cerrar() {

            cuerpo.classList.remove("control-open");

            actualizar();

        }


        boton.addEventListener("click", function () {

            if (movil.matches) {

                cuerpo.classList.toggle("control-open");

            } else {

                cuerpo.classList.toggle("control-collapsed");

            }

            actualizar();

        });


        overlay.addEventListener("click", cerrar);

        movil.addEventListener("change", cerrar);


        document.addEventListener("keydown", function (evento) {

            if (
                evento.key === "Escape" &&
                cuerpo.classList.contains("control-open")
            ) {

                cerrar();

                boton.focus();

            }

        });

        actualizar();

    }


    function generarBuscador() {

        const dialogo = document.createElement("dialog");

        dialogo.id = "studioBuscador";

        dialogo.className = "studio-command-dialog";

        dialogo.setAttribute(
            "aria-label",
            "Buscar módulos administrativos"
        );

        dialogo.innerHTML = `

            <div class="studio-command-header">

                <i class="bi bi-search"></i>

                <input type="search"
                       id="studioBuscarModulo"
                       placeholder="¿Qué quieres gestionar?"
                       autocomplete="off"
                       aria-label="Buscar módulo">

                <button type="button"
                        id="studioCerrarBuscador"
                        aria-label="Cerrar buscador">

                    <i class="bi bi-x-lg"></i>

                </button>

            </div>

            <div class="studio-command-label">

                NAVEGACIÓN RÁPIDA

            </div>

            <div id="studioResultados"
                 class="studio-command-results">
            </div>

            <div class="studio-command-footer">

                <span>Enter para abrir el primer resultado</span>

                <kbd>Esc</kbd>

            </div>

        `;

        cuerpo.appendChild(dialogo);


        const buscador = dialogo.querySelector(
            "#studioBuscarModulo"
        );

        const resultados = dialogo.querySelector(
            "#studioResultados"
        );


        function normalizar(texto) {

            return texto
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase();

        }


        function mostrarResultados() {

            const consulta = normalizar(
                buscador.value.trim()
            );

            const encontrados = modulos.filter(modulo =>

                normalizar(
                    modulo.texto + " " + modulo.descripcion
                ).includes(consulta)

            );

            resultados.replaceChildren();

            if (!encontrados.length) {

                const mensaje = document.createElement("p");

                mensaje.textContent = "No encontramos módulos.";

                resultados.appendChild(mensaje);

                return;

            }

            encontrados.forEach(modulo => {

                const enlace = document.createElement("a");

                enlace.href = modulo.pagina;

                enlace.innerHTML = `

                    <div class="studio-command-icon">

                        <i class="bi ${modulo.icono}"></i>

                    </div>

                    <div>

                        <strong>${modulo.texto}</strong>

                        <small>${modulo.descripcion}</small>

                    </div>

                    <i class="bi bi-arrow-up-right"></i>

                `;

                resultados.appendChild(enlace);

            });

        }


        function abrir() {

            if (dialogo.open) {

                return;

            }

            buscador.value = "";

            mostrarResultados();

            dialogo.showModal();

            buscador.focus();

        }


        document.getElementById("studioAbrirBuscador")
            ?.addEventListener("click", abrir);


        dialogo.querySelector("#studioCerrarBuscador")
            .addEventListener("click", function () {

                dialogo.close();

            });


        buscador.addEventListener(
            "input",
            mostrarResultados
        );


        buscador.addEventListener("keydown", function (evento) {

            if (evento.key === "Enter") {

                evento.preventDefault();

                const enlace = resultados.querySelector("a");

                if (enlace) {

                    enlace.click();

                }

            }

        });


        document.addEventListener("keydown", function (evento) {

            if (
                (evento.ctrlKey || evento.metaKey) &&
                evento.key.toLowerCase() === "k"
            ) {

                evento.preventDefault();

                if (dialogo.open) {

                    dialogo.close();

                } else {

                    abrir();

                }

            }

        });


        dialogo.addEventListener("click", function (evento) {

            if (evento.target === dialogo) {

                dialogo.close();

            }

        });

    }


    function configurarTema() {

        const boton = document.getElementById(
            "studioCambiarTema"
        );

        let tema = "light";

        try {

            tema = localStorage.getItem(
                "inkora-admin-tema"
            ) || "light";

        } catch (error) {

            console.warn("Preferencia de tema no disponible.");

        }


        function aplicarTema(nuevoTema) {

            const oscuro = nuevoTema === "dark";

            cuerpo.classList.toggle(
                "studio-dark",
                oscuro
            );

            if (boton) {

                boton.innerHTML = oscuro

                    ? '<i class="bi bi-sun"></i>'

                    : '<i class="bi bi-moon-stars"></i>';

                boton.setAttribute(
                    "aria-pressed",
                    String(oscuro)
                );

                boton.setAttribute(
                    "aria-label",
                    oscuro

                        ? "Activar modo claro"

                        : "Activar modo nocturno"
                );

            }

            document.querySelectorAll("[data-studio-theme]")
                .forEach(opcion => {

                    const activo = opcion.dataset.studioTheme ===
                        (oscuro ? "dark" : "light");

                    opcion.classList.toggle("selected", activo);

                    opcion.setAttribute(
                        "aria-pressed",
                        String(activo)
                    );

                });

            try {

                localStorage.setItem(

                    "inkora-admin-tema",

                    oscuro ? "dark" : "light"

                );

            } catch (error) {

                console.warn("No se pudo guardar el tema.");

            }

        }


        boton?.addEventListener("click", function () {

            aplicarTema(

                cuerpo.classList.contains("studio-dark")

                    ? "light"

                    : "dark"

            );

        });


        document.querySelectorAll("[data-studio-theme]")
            .forEach(opcion => {

                opcion.addEventListener("click", function () {

                    aplicarTema(opcion.dataset.studioTheme);

                });

            });


        aplicarTema(tema);

    }


    function sincronizarIndicadores() {

        const origen = document.getElementById(
            "totalStockBajo"
        );

        const destino = document.getElementById(
            "radarStockBajo"
        );

        if (!origen || !destino) {
            return;
        }

        function actualizar() {

            destino.textContent =
                origen.textContent.trim() || "—";

        }

        const observador = new MutationObserver(actualizar);

        observador.observe(origen, {

            childList: true,

            characterData: true,

            subtree: true

        });

        actualizar();

    }


    function configurarActualizacion() {

        const boton = document.getElementById("btnActualizar");

        if (!boton) {
            return;
        }

        function actualizar() {

            boton.classList.toggle(
                "control-loading",
                boton.disabled
            );

        }

        new MutationObserver(actualizar).observe(boton, {

            attributes: true,

            attributeFilter: ["disabled"]

        });

        actualizar();

    }


    cuerpo.classList.add("studio-admin");

    cargarEstilos();

    generarMenu();

    generarEncabezado();

    generarRuta();

    configurarMenu();

    generarBuscador();

    configurarTema();

    sincronizarIndicadores();

    configurarActualizacion();

})();