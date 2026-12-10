(function () {

    "use strict";

    if (
        !document.body.classList.contains(
            "administrador"
        )
    ) {

        return;

    }


    /* ==========================================
       INICIALES DEL ADMINISTRADOR
    ========================================== */

    function configurarIdentidad() {

        const nombre = document.getElementById(
            "nombrePerfil"
        );

        const inicial = document.getElementById(
            "studioInicial"
        );

        if (!nombre || !inicial) {

            return;

        }


        function actualizarInicial() {

            const texto = nombre.textContent.trim();

            const letras = texto

                .split(/\s+/)

                .filter(Boolean)

                .slice(0, 2)

                .map(palabra =>

                    palabra.charAt(0).toUpperCase()

                )

                .join("");

            inicial.textContent = letras || "A";

        }


        const observador = new MutationObserver(
            actualizarInicial
        );

        observador.observe(nombre, {

            childList: true,

            characterData: true,

            subtree: true

        });

        actualizarInicial();

    }


    /* ==========================================
       INDICADOR DE CONTRASEÑA
    ========================================== */

    function configurarFortaleza() {

        const contrasena = document.getElementById(
            "nuevaContrasena"
        );

        const mensaje = document.getElementById(
            "studioPasswordLevel"
        );

        const barras = document.querySelectorAll(
            ".studio-strength-bars span"
        );

        if (
            !contrasena ||
            !mensaje ||
            !barras.length
        ) {

            return;

        }


        function actualizar() {

            const valor = contrasena.value;

            let nivel = 0;

            if (valor.length >= 8) {

                nivel++;

            }

            if (valor.length >= 12) {

                nivel++;

            }

            if (
                valor.length >= 8 &&
                /[A-Z]/.test(valor) &&
                /[a-z]/.test(valor)
            ) {

                nivel++;

            }

            if (
                valor.length >= 8 &&
                /[0-9]/.test(valor) &&
                /[^a-zA-Z0-9]/.test(valor)
            ) {

                nivel++;

            }


            const niveles = [

                "Fortaleza orientativa",

                "Básica",

                "Intermedia",

                "Buena combinación",

                "Mayor variedad y longitud"

            ];


            const colores = [

                "",

                "#dc6473",

                "#d6a34d",

                "#639bce",

                "#35a37a"

            ];


            mensaje.textContent = niveles[nivel];

            mensaje.style.color =
                colores[nivel] || "";


            barras.forEach((barra, indice) => {

                barra.style.background = indice < nivel

                    ? colores[nivel]

                    : "";

            });

        }


        contrasena.addEventListener(
            "input",
            actualizar
        );

        contrasena.form?.addEventListener(
            "reset",
            function () {

                requestAnimationFrame(actualizar);

            }
        );

        actualizar();

    }


    /* ==========================================
       COMPROBAR COINCIDENCIA
    ========================================== */

    function configurarCoincidencia() {

        const nueva = document.getElementById(
            "nuevaContrasena"
        );

        const confirmar = document.getElementById(
            "confirmarContrasena"
        );

        const mensaje = document.getElementById(
            "studioPasswordMatch"
        );

        if (
            !nueva ||
            !confirmar ||
            !mensaje
        ) {

            return;

        }


        function comprobar() {

            mensaje.classList.remove(

                "studio-match",

                "studio-no-match"

            );

            if (!confirmar.value) {

                mensaje.textContent = "";

                return;

            }

            if (nueva.value === confirmar.value) {

                mensaje.textContent =
                    "Las contraseñas coinciden.";

                mensaje.classList.add(
                    "studio-match"
                );

            } else {

                mensaje.textContent =
                    "Las contraseñas no coinciden.";

                mensaje.classList.add(
                    "studio-no-match"
                );

            }

        }


        nueva.addEventListener(
            "input",
            comprobar
        );

        confirmar.addEventListener(
            "input",
            comprobar
        );

        nueva.form?.addEventListener(
            "reset",
            function () {

                requestAnimationFrame(comprobar);

            }
        );

    }


    /* ==========================================
       ADMINISTRADOR AUTENTICADO
    ========================================== */

    async function cargarAdministrador() {

        const cuenta = document.querySelector(
            ".control-account-info > span"
        );

        if (!cuenta) {

            return;

        }

        if (
            document.getElementById(
                "nombreAdministrador"
            ) ||

            document.getElementById(
                "nombreEncabezado"
            )
        ) {

            return;

        }

        try {

            const respuesta = await fetch(

                "../../Modelo/gestionarPerfil.php?filtro=perfil",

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

            if (
                !respuesta.ok ||
                !resultado.success
            ) {

                throw new Error(

                    resultado.mensaje ||

                    "No se pudo consultar el perfil."

                );

            }


            const nombre = resultado.perfil?.nombre;

            if (nombre) {

                cuenta.textContent = nombre;

            }

        } catch (error) {

            console.error(

                "Error al cargar administrador:",

                error.message

            );

        }

    }


    /* ==========================================
       INICIALIZAR
    ========================================== */

    configurarIdentidad();

    configurarFortaleza();

    configurarCoincidencia();

    cargarAdministrador();

})();