const formularioRegistro = document.getElementById("FormRegistro");

const contrasena = document.getElementById("Contrasena");

const confirmarContrasena = document.getElementById("ConfirmarContrasena");

const toggleContrasena = document.getElementById("toggleContrasena");

const toggleConfirmarContrasena = document.getElementById("toggleConfirmarContrasena");

const fotoPerfil = document.getElementById("FotoPerfil");

const fotoDropZone = document.getElementById("fotoDropZone");

const fotoDropLabel = document.getElementById("fotoDropLabel");

const fotoPreview = document.getElementById("fotoPreview");

const fotoPreviewImg = document.getElementById("fotoPreviewImg");

const fotoPreviewName = document.getElementById("fotoPreviewName");

const quitarFoto = document.getElementById("quitarFoto");


// MOSTRAR Y OCULTAR CONTRASEÑA

function togglePassword(input, boton){

    const icono = boton.querySelector("i");

    if(input.type === "password"){

        input.type = "text";

        icono.className = "bi bi-eye-slash";

        boton.setAttribute(
            "aria-label",
            "Ocultar contraseña"
        );

    } else {

        input.type = "password";

        icono.className = "bi bi-eye";

        boton.setAttribute(
            "aria-label",
            "Mostrar contraseña"
        );
    }
}


toggleContrasena.addEventListener("click", function(){

    togglePassword(contrasena, toggleContrasena);

});


toggleConfirmarContrasena.addEventListener("click", function(){

    togglePassword(
        confirmarContrasena,
        toggleConfirmarContrasena
    );

});


// MOSTRAR FOTO DE PERFIL

function handleFotoChange(){

    const archivo = fotoPerfil.files[0];

    if(!archivo){

        removeFoto();

        return;
    }

    const formatos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if(!formatos.includes(archivo.type)){

        alert("Seleccione una imagen JPG, PNG o WEBP");

        removeFoto();

        return;
    }

    if(archivo.size > 5 * 1024 * 1024){

        alert("La imagen no puede superar los 5 MB");

        removeFoto();

        return;
    }

    const lector = new FileReader();

    lector.onload = function(evento){

        if(fotoPerfil.files[0] !== archivo){

            return;
        }

        fotoPreviewImg.src = evento.target.result;

        fotoPreviewName.textContent = archivo.name;

        fotoDropLabel.style.display = "none";

        fotoPreview.style.display = "flex";
    };

    lector.readAsDataURL(archivo);
}


// QUITAR FOTO DE PERFIL

function removeFoto(){

    fotoPerfil.value = "";

    fotoPreviewImg.removeAttribute("src");

    fotoPreviewName.textContent = "";

    fotoDropLabel.style.display = "flex";

    fotoPreview.style.display = "none";
}


fotoPerfil.addEventListener("change", handleFotoChange);

quitarFoto.addEventListener("click", removeFoto);


// ARRASTRAR FOTO DE PERFIL

["dragenter", "dragover"].forEach(function(evento){

    fotoDropZone.addEventListener(evento, function(e){

        e.preventDefault();

        fotoDropZone.classList.add("drag-active");

    });
});


["dragleave", "drop"].forEach(function(evento){

    fotoDropZone.addEventListener(evento, function(e){

        e.preventDefault();

        fotoDropZone.classList.remove("drag-active");

    });
});


fotoDropZone.addEventListener("drop", function(evento){

    if(evento.dataTransfer.files.length > 0){

        const archivos = new DataTransfer();

        archivos.items.add(evento.dataTransfer.files[0]);

        fotoPerfil.files = archivos.files;

        handleFotoChange();
    }
});


// SOLICITUD AL SERVIDOR

async function solicitarApi(metodo, datos){

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        }
    };

    if(datos){

        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(
        "../../Modelo/gestionarUsuarios.php",
        opciones
    );

    const resultado = await respuesta.json();

    if(!respuesta.ok || !resultado.success){

        throw new Error(
            resultado.mensaje || "Error en la solicitud"
        );
    }

    return resultado;
}


// REGISTRAR USUARIO

formularioRegistro.addEventListener("submit", async function(evento){

    evento.preventDefault();

    const datos = {

        nombre: document.getElementById("Nombre").value,

        apellido: document.getElementById("Apellido").value,

        documento: document.getElementById("Documento").value,

        tipo_documento: document.getElementById("TipoDocumento").value,

        telefono: document.getElementById("Telefono").value,

        correo: document.getElementById("Correo").value,

        direccion: document.getElementById("Direccion").value,

        fecha_nacimiento: document.getElementById("FechaNacimiento").value,

        contrasena: contrasena.value,

        confirmarContrasena: confirmarContrasena.value
    };

    const boton = formularioRegistro.querySelector(
        'button[type="submit"]'
    );

    try {

        if(datos.contrasena !== datos.confirmarContrasena){

            throw new Error("Las contraseñas no coinciden");
        }

        boton.disabled = true;

        const resultado = await solicitarApi("POST", datos);

        alert(resultado.mensaje);

        formularioRegistro.reset();

        removeFoto();

        window.location.href = "Login.html";

    } catch(error){

        alert(error.message);

    } finally {

        boton.disabled = false;
    }
});