(function () {

    "use strict";

    const formulario = document.getElementById("FormRegistro");

    if (!formulario) {
        return;
    }

    const paneles = Array.from(
        formulario.querySelectorAll("[data-paso]")
    );

    const indicadores = document.querySelectorAll(
        "[data-indicador]"
    );

    const barraProgreso = document.getElementById(
        "barraProgreso"
    );

    const progresoRegistro = document.getElementById(
        "progresoRegistro"
    );

    const textoPaso = document.getElementById(
        "textoPaso"
    );

    const porcentajePaso = document.getElementById(
        "porcentajePaso"
    );

    const contrasena = document.getElementById(
        "Contrasena"
    );

    const confirmar = document.getElementById(
        "ConfirmarContrasena"
    );

    const barraFortaleza = document.getElementById(
        "passwordStrength"
    );

    const textoFortaleza = document.getElementById(
        "passwordStrengthText"
    );

    const textoCoincidencia = document.getElementById(
        "passwordMatch"
    );

    let pasoActual = 0;

    let validandoFormulario = false;

    const reducirMovimiento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* =====================================
       MOSTRAR ETAPA
    ===================================== */

    function mostrarPaso(numero, enfocar = false) {

        if (numero < 0 || numero >= paneles.length) {
            return;
        }

        pasoActual = numero;

        paneles.forEach((panel, index) => {

            panel.hidden = index !== pasoActual;

            panel.classList.remove("ir-enter");

            if (index === pasoActual) {

                void panel.offsetWidth;

                panel.classList.add("ir-enter");

            }

        });

        actualizarProgreso();

        actualizarIndicadores();

        if (pasoActual === 2) {

            actualizarResumen();

        }

        if (enfocar) {

            const titulo = paneles[pasoActual]
                .querySelector("h1");

            if (titulo) {

                titulo.tabIndex = -1;

                titulo.focus({
                    preventScroll: true
                });

            }

            document.querySelector(".ir-main").scrollIntoView({

                behavior: reducirMovimiento.matches
                    ? "instant"
                    : "smooth",

                block: "start"

            });

        }

    }


    /* =====================================
       BARRA DE PROGRESO
    ===================================== */

    function actualizarProgreso() {

        const porcentaje = (
            (pasoActual + 1) / paneles.length
        ) * 100;

        barraProgreso.style.width = `${porcentaje}%`;

        textoPaso.textContent =
            `Paso ${pasoActual + 1} de ${paneles.length}`;

        porcentajePaso.textContent =
            `${Math.round(porcentaje)}%`;

        progresoRegistro.setAttribute(
            "aria-valuenow",
            String(Math.round(porcentaje))
        );

    }


    /* =====================================
       INDICADORES DEL MENU IZQUIERDO
    ===================================== */

    function actualizarIndicadores() {

        indicadores.forEach((indicador, index) => {

            const numero = indicador.querySelector(
                ".ir-step-number"
            );

            indicador.classList.toggle(
                "active",
                index === pasoActual
            );

            indicador.classList.toggle(
                "completed",
                index < pasoActual
            );

            if (index === pasoActual) {

                indicador.setAttribute(
                    "aria-current",
                    "step"
                );

            } else {

                indicador.removeAttribute("aria-current");

            }

            if (index < pasoActual) {

                numero.innerHTML =
                    '<i class="bi bi-check-lg"></i>';

            } else {

                numero.textContent =
                    String(index + 1).padStart(2, "0");

            }

        });

    }


    /* =====================================
       VALIDACION VISUAL DE CAMPOS
    ===================================== */

    function validarCampo(campo, mostrarVacio = false) {

        campo.classList.remove(
            "campo-valido",
            "campo-invalido"
        );

        if (!campo.value && !mostrarVacio) {

            campo.removeAttribute("aria-invalid");

            return campo.validity.valid;

        }

        const valido = campo.validity.valid;

        campo.classList.add(

            valido

                ? "campo-valido"

                : "campo-invalido"

        );

        campo.setAttribute(
            "aria-invalid",
            String(!valido)
        );

        return valido;

    }


    /* =====================================
       VALIDAR ETAPA ACTUAL
    ===================================== */

    function validarPaso(numeroPaso) {

        verificarCoincidencia();

        const campos = paneles[numeroPaso]
            .querySelectorAll("input, select");

        for (const campo of campos) {

            if (!campo.willValidate) {
                continue;
            }

            if (!validarCampo(campo, true)) {

                campo.focus();

                campo.reportValidity();

                return false;

            }

        }

        return true;

    }


    /* =====================================
       AVANZAR Y RETROCEDER
    ===================================== */

    function siguientePaso() {

        if (!validarPaso(pasoActual)) {
            return;
        }

        mostrarPaso(
            pasoActual + 1,
            true
        );

    }

    function anteriorPaso() {

        mostrarPaso(
            pasoActual - 1,
            true
        );

    }

    formulario.querySelectorAll("[data-siguiente]")
        .forEach(boton => {

            boton.addEventListener(
                "click",
                siguientePaso
            );

        });

    formulario.querySelectorAll("[data-anterior]")
        .forEach(boton => {

            boton.addEventListener(
                "click",
                anteriorPaso
            );

        });


    /* =====================================
       INDICADOR DE CONTRASEÑA
    ===================================== */

    function evaluarContrasena() {

        const valor = contrasena.value;

        let nivel = 0;

        if (valor.length >= 8) {
            nivel++;
        }

        if (valor.length >= 12) {
            nivel++;
        }

        if (/[a-z]/.test(valor) &&
            /[A-Z]/.test(valor)) {

            nivel++;

        }

        if (/[0-9]/.test(valor) ||
            /[^A-Za-z0-9\s]/.test(valor)) {

            nivel++;

        }

        if (valor.length > 0 && valor.length < 8) {
            nivel = 1;
        }

        barraFortaleza.className = "ir-strength";

        textoFortaleza.className = "ir-hint";

        const segmentos = barraFortaleza
            .querySelectorAll("span");

        segmentos.forEach((segmento, index) => {

            segmento.classList.toggle(
                "activo",
                index < nivel
            );

        });

        if (!valor) {

            textoFortaleza.textContent =
                "Utiliza mínimo 8 caracteres.";

        } else if (valor.length < 8) {

            barraFortaleza.classList.add("debil");

            textoFortaleza.classList.add("incorrecto");

            textoFortaleza.textContent =
                "La contraseña debe tener mínimo 8 caracteres.";

        } else if (nivel === 1) {

            barraFortaleza.classList.add("debil");

            textoFortaleza.textContent =
                "Puedes mejorarla utilizando más caracteres.";

        } else if (nivel === 2) {

            barraFortaleza.classList.add("media");

            textoFortaleza.textContent =
                "Fortaleza media.";

        } else if (nivel === 3) {

            barraFortaleza.classList.add("buena");

            textoFortaleza.textContent =
                "Buena combinación de caracteres.";

        } else {

            barraFortaleza.classList.add("fuerte");

            textoFortaleza.classList.add("correcto");

            textoFortaleza.textContent =
                "Buena longitud y variedad de caracteres.";

        }

        validarCampo(contrasena);

        verificarCoincidencia();

    }


    /* =====================================
       CONFIRMAR CONTRASEÑA
    ===================================== */

    function verificarCoincidencia() {

        confirmar.setCustomValidity("");

        confirmar.classList.remove(
            "campo-valido",
            "campo-invalido"
        );

        textoCoincidencia.className = "ir-hint";

        if (!confirmar.value) {

            textoCoincidencia.textContent =
                "Las contraseñas deben coincidir.";

            confirmar.removeAttribute("aria-invalid");

            return;

        }

        if (contrasena.value !== confirmar.value) {

            confirmar.setCustomValidity(
                "Las contraseñas no coinciden."
            );

            confirmar.classList.add("campo-invalido");

            confirmar.setAttribute("aria-invalid", "true");

            textoCoincidencia.classList.add("incorrecto");

            textoCoincidencia.textContent =
                "Las contraseñas no coinciden.";

            return;

        }

        if (contrasena.value.length < 8) {

            confirmar.setCustomValidity(
                "La contraseña debe tener mínimo 8 caracteres."
            );

            confirmar.classList.add("campo-invalido");

            confirmar.setAttribute("aria-invalid", "true");

            textoCoincidencia.classList.add("incorrecto");

            textoCoincidencia.textContent =
                "Debes utilizar mínimo 8 caracteres.";

            return;

        }

        confirmar.classList.add("campo-valido");

        confirmar.setAttribute("aria-invalid", "false");

        textoCoincidencia.classList.add("correcto");

        textoCoincidencia.textContent =
            "Las contraseñas coinciden correctamente.";

    }


    /* =====================================
       EVENTOS DE LOS CAMPOS
    ===================================== */

    contrasena.addEventListener(
        "input",
        evaluarContrasena
    );

    confirmar.addEventListener(
        "input",
        verificarCoincidencia
    );

    formulario.querySelectorAll(".form-control")
        .forEach(campo => {

            if (
                campo === contrasena ||
                campo === confirmar
            ) {
                return;
            }

            campo.addEventListener("blur", function () {

                validarCampo(campo);

            });

            campo.addEventListener("change", function () {

                validarCampo(campo);

            });

            campo.addEventListener("input", function () {

                if (
                    campo.classList.contains("campo-invalido") ||
                    campo.classList.contains("campo-valido")
                ) {

                    validarCampo(campo);

                }

            });

        });


    /* =====================================
       RESUMEN DE LA CUENTA
    ===================================== */

    function actualizarResumen() {

        const nombre = document.getElementById(
            "Nombre"
        ).value.trim();

        const apellido = document.getElementById(
            "Apellido"
        ).value.trim();

        const correo = document.getElementById(
            "Correo"
        ).value.trim();

        document.getElementById(
            "resumenNombre"
        ).textContent = `${nombre} ${apellido}`.trim();

        document.getElementById(
            "resumenCorreo"
        ).textContent = correo;

    }


    /* =====================================
       EVITAR ENVIO ANTES DEL ULTIMO PASO
    ===================================== */

    formulario.addEventListener("keydown", function (evento) {

        if (
            evento.key === "Enter" &&
            pasoActual < paneles.length - 1 &&
            evento.target.matches(
                "input:not([type='file']):not([type='button'])"
            )
        ) {

            evento.preventDefault();

            siguientePaso();

        }

    });


    /* =====================================
       MOSTRAR CAMPOS INVALIDOS OCULTOS
    ===================================== */

    formulario.addEventListener("invalid", function (evento) {

        const campo = evento.target;

        const panel = campo.closest("[data-paso]");

        if (!panel) {
            return;
        }

        if (!validandoFormulario) {

            validandoFormulario = true;

            const numeroPaso = Number(
                panel.dataset.paso
            );

            mostrarPaso(numeroPaso);

            campo.classList.add("campo-invalido");

            setTimeout(function () {

                campo.focus();

                validandoFormulario = false;

            }, 0);

        }

    }, true);


    /* =====================================
       COMPROBACION ANTES DEL ENVIO
    ===================================== */

    formulario.addEventListener("submit", function (evento) {

        if (pasoActual !== paneles.length - 1) {

            evento.preventDefault();

            evento.stopImmediatePropagation();

            siguientePaso();

            return;

        }

        verificarCoincidencia();

        const campoInvalido = Array.from(
            formulario.elements
        ).find(campo =>

            campo.willValidate &&
            !campo.validity.valid

        );

        if (campoInvalido) {

            evento.preventDefault();

            evento.stopImmediatePropagation();

            const panel = campoInvalido.closest(
                "[data-paso]"
            );

            if (panel) {

                mostrarPaso(
                    Number(panel.dataset.paso)
                );

            }

            campoInvalido.reportValidity();

        }

        /*
            Si todos los datos son correctos,
            Registro.js conserva el control del envío.

            Aquí no se realiza fetch ni se cambia
            la conexión existente con PHP.
        */

    }, true);


    /* =====================================
       REINICIAR FORMULARIO
    ===================================== */

    formulario.addEventListener("reset", function () {

        setTimeout(function () {

            formulario.querySelectorAll(".form-control")
                .forEach(campo => {

                    campo.classList.remove(
                        "campo-valido",
                        "campo-invalido"
                    );

                    campo.removeAttribute("aria-invalid");

                });

            confirmar.setCustomValidity("");

            evaluarContrasena();

            mostrarPaso(0);

        }, 0);

    });


    /* =====================================
       INICIAR REGISTRO
    ===================================== */

    mostrarPaso(0);

    evaluarContrasena();

})();