const formularioLogin = document.getElementById("loginForm");

const password = document.getElementById("loginPassword");

const toggle = document.getElementById("togglePassword");

const icon = document.getElementById("passwordIcon");

const roleSelect = document.getElementById("roleSelect");

const roleHelp = document.getElementById("roleHelp");


// MOSTRAR Y OCULTAR CONTRASEÑA

if (toggle && password && icon) {

    toggle.addEventListener("click", function () {

        if (password.type === "password") {

            password.type = "text";

            icon.classList.remove("bi-eye");

            icon.classList.add("bi-eye-slash");

            toggle.setAttribute(
                "aria-label",
                "Ocultar contraseña"
            );

        } else {

            password.type = "password";

            icon.classList.remove("bi-eye-slash");

            icon.classList.add("bi-eye");

            toggle.setAttribute(
                "aria-label",
                "Mostrar contraseña"
            );
        }
    });
}


// MENSAJE SEGUN EL ROL SELECCIONADO

if (roleSelect && roleHelp) {

    roleSelect.addEventListener("change", function () {

        const selected = roleSelect.options[
            roleSelect.selectedIndex
        ];

        const role = selected
            ? selected.text.trim().toLowerCase()
            : "";

        if (role === "proveedor") {

            roleHelp.textContent =
                "Accederás al dashboard correspondiente a tu proveedor.";

        } else if (role === "administrador") {

            roleHelp.textContent =
                "Accederás al panel administrativo de INKORA.";

        } else if (role === "vendedor") {

            roleHelp.textContent =
                "Accederás al área de gestión de ventas.";

        } else if (role === "usuario" || role === "cliente") {

            roleHelp.textContent =
                "Accederás al área principal de INKORA.";

        } else {

            roleHelp.textContent =
                "Selecciona el rol con el que fue registrada tu cuenta.";
        }
    });
}


// SOLICITUD AL SERVIDOR

async function solicitarApi(metodo, datos) {

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        }
    };

    if (datos) {

        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(
        "../../Modelo/gestionarLogin.php",
        opciones
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok || !resultado.success) {

        throw new Error(
            resultado.mensaje || "Error al iniciar sesion"
        );
    }

    return resultado;
}


// INICIAR SESION

formularioLogin.addEventListener("submit", async function (evento) {

    evento.preventDefault();

    const datos = {

        correo: document.getElementById("Correo").value,

        contrasena: password.value,

        id_rol: roleSelect.value
    };

    try {

        const resultado = await solicitarApi("POST", datos);

        switch (resultado.rol) {

            case "Administrador":

                window.location.href =
                    "../Dashboard/Index.html";

                break;

            case "Usuario":

                window.location.href =
                    "../Cliente/Dashboard.html";

                break;

            case "Vendedor":

                window.location.href =
                    "../Vendedor/Dashboard.html";

                break;

            case "Proveedor":

                window.location.href =
                    "../Proveedor/Dashboard.html";

                break;

            default:

                window.location.href =
                    "AccesoDenegado.html";

                break;
        }

    } catch (error) {

        alert(error.message);
    }
});