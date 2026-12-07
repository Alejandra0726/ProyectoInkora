const encabezadoPublico = document.getElementById("encabezado");
const piePaginaPublico = document.getElementById("piePagina");

const paginaActual = window.location.pathname
    .split("/")
    .pop()
    .toLowerCase();

const enlacesMenu = [
    { nombre: "Inicio", ruta: "Index.html" },
    { nombre: "Productos", ruta: "Productos.html" },
    { nombre: "Categorías", ruta: "Categorias.html" },
    { nombre: "Ofertas", ruta: "Ofertas.html" },
    { nombre: "Nosotros", ruta: "Nosotros.html" }
];

function crearNavegacion() {

    if (!encabezadoPublico) {
        return;
    }

    const enlaces = enlacesMenu.map(enlace => {

        const activo = paginaActual === enlace.ruta.toLowerCase();

        return `
            <a href="${enlace.ruta}"
               ${activo ? 'class="activo" aria-current="page"' : ""}>

                ${enlace.nombre}

            </a>
        `;

    }).join("");

    encabezadoPublico.classList.add("encabezado");

    encabezadoPublico.innerHTML = `

        <div class="contenedor navegacion">

            <a href="Index.html" class="marca">

                <img src="../../Assets/img/logo-inkora.png"
                     alt="Logo INKORA">

                <div class="marca-texto">

                    <strong>INKORA</strong>

                    <span>Crea, imprime, inspira</span>

                </div>

            </a>

            <button type="button"
                    id="botonMenu"
                    class="boton-menu"
                    aria-label="Abrir menú"
                    aria-controls="menuPublico"
                    aria-expanded="false">

                <i class="bi bi-list"></i>

            </button>

            <nav class="menu"
                 id="menuPublico"
                 aria-label="Navegación principal">

                ${enlaces}

            </nav>

            <div class="acciones-cuenta">

                <a href="../Account/Login.html" class="btn-login">

                    <i class="bi bi-person"></i>

                    Iniciar sesión

                </a>

                <a href="../Account/Registro.html"
                   class="btn-principal">

                    Crear cuenta

                </a>

            </div>

        </div>

    `;

    const botonMenu = document.getElementById("botonMenu");
    const menu = document.getElementById("menuPublico");

    botonMenu.addEventListener("click", function () {

        const abierto = menu.classList.toggle("mostrar");

        botonMenu.setAttribute("aria-expanded", abierto);

        botonMenu.setAttribute(
            "aria-label",
            abierto ? "Cerrar menú" : "Abrir menú"
        );

        botonMenu.innerHTML = abierto
            ? '<i class="bi bi-x-lg"></i>'
            : '<i class="bi bi-list"></i>';

    });

}


function crearPiePagina() {

    if (!piePaginaPublico) {
        return;
    }

    piePaginaPublico.classList.add("footer");

    piePaginaPublico.innerHTML = `

        <div class="contenedor">

            <div class="footer-grid">

                <div class="footer-marca">

                    <a href="Index.html" class="marca">

                        <img src="../../Assets/img/logo-inkora.png"
                             alt="INKORA">

                        <div class="marca-texto">

                            <strong>INKORA</strong>

                            <span>Crea, imprime, inspira</span>

                        </div>

                    </a>

                    <p>
                        Un espacio para quienes disfrutan
                        aprender, crear y transformar ideas.
                    </p>

                </div>

                <div class="footer-enlaces">

                    <h3>Explorar</h3>

                    <a href="Index.html">Inicio</a>

                    <a href="Productos.html">Productos</a>

                    <a href="Categorias.html">Categorías</a>

                    <a href="Ofertas.html">Ofertas</a>

                </div>

                <div class="footer-enlaces">

                    <h3>Mi cuenta</h3>

                    <a href="../Account/Login.html">
                        Iniciar sesión
                    </a>

                    <a href="../Account/Registro.html">
                        Crear cuenta
                    </a>

                </div>

                <div class="footer-enlaces">

                    <h3>Información</h3>

                    <a href="Nosotros.html">
                        Nosotros
                    </a>

                    <a href="Privacidad.html">
                        Política de privacidad
                    </a>

                </div>

            </div>

            <div class="footer-inferior">

                <p>
                    © ${new Date().getFullYear()} INKORA.
                    Todos los derechos reservados.
                </p>

                <span>Crea, imprime, inspira.</span>

            </div>

        </div>

    `;

}

crearNavegacion();
crearPiePagina();