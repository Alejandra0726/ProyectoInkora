const menuProveedor = document.getElementById("menuProveedor");

if (menuProveedor) {

    menuProveedor.innerHTML = `

        <div class="kores-sidebar-brand">

            <img src="../../Assets/img/logo-inkora.png"
                 alt="INKORA">

            <div>

                <strong>INKORA</strong>

                <small>Papelería & Creatividad</small>

            </div>

        </div>

        <div class="kores-company">

            <div class="kores-company-logo">

                Kores

            </div>

            <p>PORTAL DEL PROVEEDOR</p>

        </div>

        <div class="sidebar-label">

            MENÚ PRINCIPAL

        </div>

        <nav class="panel-menu">

            <a href="Dashboard.html">

                <i class="bi bi-grid-1x2"></i>

                <span>Resumen</span>

            </a>

            <a href="Productos.html">

                <i class="bi bi-box-seam"></i>

                <span>Mis productos</span>

            </a>

            <a href="CrearProducto.html">

                <i class="bi bi-plus-square"></i>

                <span>Nuevo producto</span>

            </a>

            <a href="Precios.html">

                <i class="bi bi-tags"></i>

                <span>Gestión de precios</span>

            </a>

            <a href="StockBajo.html">

                <i class="bi bi-exclamation-triangle"></i>

                <span>Stock bajo</span>

            </a>

        </nav>

        <div class="sidebar-separator"></div>

        <div class="sidebar-label">

            GESTIÓN DE REPOSICIÓN

        </div>

        <nav class="panel-menu">

            <a href="Solicitudes.html">

                <i class="bi bi-clipboard2-check"></i>

                <span>Solicitudes</span>

            </a>

            <a href="NuevaSolicitud.html">

                <i class="bi bi-file-earmark-plus"></i>

                <span>Nueva solicitud</span>

            </a>

        </nav>

        <div class="kores-sidebar-bottom">

            <div class="kores-slogan">

                <strong>Kores.</strong>

                <p>

                    Libera<br>

                    tus ideas.

                </p>

                <i class="bi bi-pencil"></i>

                <div class="kores-slogan-line"></div>

            </div>

            <a href="../Account/Login.html"
               class="kores-logout">

                <i class="bi bi-box-arrow-right"></i>

                <span>Volver al login</span>

            </a>

        </div>

    `;

    const paginaActual = window.location.pathname
        .split("/")
        .pop();

    menuProveedor.querySelectorAll("nav a")
        .forEach(enlace => {

            const paginaEnlace =
                enlace.getAttribute("href");

            if (paginaEnlace === paginaActual) {

                enlace.classList.add("active");

                enlace.setAttribute(
                    "aria-current",
                    "page"
                );

            }

        });

}


// MANEJO DE IMÁGENES

const imagenesProveedor = document.querySelectorAll(

    ".premium-product-image img, .kores-hero-image img"

);

imagenesProveedor.forEach(imagen => {

    function imagenCargada() {

        imagen.hidden = false;

        const icono = imagen.parentElement.querySelector(
            ".image-placeholder"
        );

        if (icono) {

            icono.hidden = true;

        }

    }

    function imagenNoEncontrada() {

        const respaldo = imagen.dataset.fallback;

        if (respaldo) {

            delete imagen.dataset.fallback;

            imagen.src = respaldo;

        } else {

            imagen.hidden = true;

            const icono = imagen.parentElement.querySelector(
                ".image-placeholder"
            );

            if (icono) {

                icono.hidden = false;

            }

        }

    }

    imagen.addEventListener(
        "load",
        imagenCargada
    );

    imagen.addEventListener(
        "error",
        imagenNoEncontrada
    );

    if (imagen.complete) {

        if (imagen.naturalWidth === 0) {

            imagenNoEncontrada();

        } else {

            imagenCargada();

        }

    }

});