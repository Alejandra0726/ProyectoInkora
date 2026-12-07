const carrusel = document.getElementById("carruselProductos");

const imagenCarrusel = document.getElementById("imagenCarrusel");
const carruselVacio = document.getElementById("carruselVacio");

const anteriorCarrusel = document.getElementById("anteriorCarrusel");
const siguienteCarrusel = document.getElementById("siguienteCarrusel");
const indicadoresCarrusel = document.getElementById("indicadoresCarrusel");

const nombreCarrusel = document.getElementById("nombreCarrusel");
const categoriaCarrusel = document.getElementById("categoriaCarrusel");
const precioCarrusel = document.getElementById("precioCarrusel");

const imagenesCarrusel = [
    {
        imagen: "../../Assets/img/carrusel/escolar.webp",
        titulo: "Todo para aprender",
        categoria: "Escolar"
    },
    {
        imagen: "../../Assets/img/carrusel/oficina.webp",
        titulo: "Organiza tus ideas",
        categoria: "Oficina"
    },
    {
        imagen: "../../Assets/img/carrusel/creatividad.webp",
        titulo: "Despierta tu creatividad",
        categoria: "Creatividad"
    },
    {
        imagen: "../../Assets/img/carrusel/regalos.webp",
        titulo: "Detalles que inspiran",
        categoria: "Regalos"
    }
];

let posicion = 0;
let intervalo = null;

const duracion = 4000;

const reducirMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

/* BARRA DE PROGRESO */

const progreso = document.createElement("div");

progreso.className = "progreso-carrusel";

carrusel.appendChild(progreso);

/* BOTON PAUSAR */

const botonPausa = document.createElement("button");

botonPausa.type = "button";
botonPausa.className = "pausa-carrusel";
botonPausa.setAttribute("aria-label", "Pausar carrusel");
botonPausa.innerHTML = '<i class="bi bi-pause-fill"></i>';

carrusel.appendChild(botonPausa);

let pausado = reducirMovimiento.matches;

/* PRECARGAR IMAGENES */

imagenesCarrusel.forEach(producto => {

    const imagen = new Image();

    imagen.src = producto.imagen;

});

/* MOSTRAR IMAGEN */

function mostrarImagen() {

    const producto = imagenesCarrusel[posicion];

    imagenCarrusel.classList.remove("animar");

    nombreCarrusel.classList.remove("animar-texto");
    categoriaCarrusel.classList.remove("animar-texto");

    imagenCarrusel.onload = function () {

        imagenCarrusel.hidden = false;
        carruselVacio.hidden = true;

        void imagenCarrusel.offsetWidth;

        imagenCarrusel.classList.add("animar");

    };

    imagenCarrusel.onerror = function () {

        imagenCarrusel.hidden = true;
        carruselVacio.hidden = false;

        carruselVacio.querySelector("span").textContent =
            "Imagen no disponible";

    };

    imagenCarrusel.alt = producto.titulo;
    imagenCarrusel.src = producto.imagen;

    nombreCarrusel.textContent = producto.titulo;

    categoriaCarrusel.textContent = producto.categoria;

    precioCarrusel.textContent = "";

    void nombreCarrusel.offsetWidth;

    nombreCarrusel.classList.add("animar-texto");

    categoriaCarrusel.classList.add("animar-texto");

    actualizarIndicadores();

}

/* SIGUIENTE IMAGEN */

function siguienteImagen() {

    posicion = (posicion + 1) % imagenesCarrusel.length;

    mostrarImagen();

}

/* IMAGEN ANTERIOR */

function anteriorImagen() {

    posicion = (
        posicion - 1 + imagenesCarrusel.length
    ) % imagenesCarrusel.length;

    mostrarImagen();

}

/* BARRA DE TIEMPO */

function reiniciarProgreso() {

    progreso.classList.remove("en-progreso");

    void progreso.offsetWidth;

    progreso.classList.add("en-progreso");

}

/* DETENER CARRUSEL */

function detenerCarrusel() {

    clearInterval(intervalo);

    intervalo = null;

    progreso.classList.remove("en-progreso");

}

/* MOVIMIENTO AUTOMATICO */

function activarCarrusel() {

    detenerCarrusel();

    if (pausado || reducirMovimiento.matches) {

        return;

    }

    reiniciarProgreso();

    intervalo = setInterval(function () {

        siguienteImagen();

        reiniciarProgreso();

    }, duracion);

}

/* BOTON DE PAUSA */

function actualizarBotonPausa() {

    botonPausa.innerHTML = pausado
        ? '<i class="bi bi-play-fill"></i>'
        : '<i class="bi bi-pause-fill"></i>';

    botonPausa.setAttribute(
        "aria-label",
        pausado ? "Reproducir carrusel" : "Pausar carrusel"
    );

}

botonPausa.addEventListener("click", function () {

    pausado = !pausado;

    actualizarBotonPausa();

    if (pausado) {

        detenerCarrusel();

    } else {

        activarCarrusel();

    }

});

/* INDICADORES */

function crearIndicadores() {

    indicadoresCarrusel.replaceChildren();

    imagenesCarrusel.forEach((imagen, index) => {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "indicador-carrusel";

        boton.setAttribute(
            "aria-label",
            `Mostrar ${imagen.categoria}`
        );

        boton.addEventListener("click", function () {

            posicion = index;

            mostrarImagen();

            activarCarrusel();

        });

        indicadoresCarrusel.appendChild(boton);

    });

}

function actualizarIndicadores() {

    document.querySelectorAll(".indicador-carrusel")
        .forEach((indicador, index) => {

            indicador.classList.toggle(
                "activo",
                index === posicion
            );

            indicador.setAttribute(
                "aria-pressed",
                index === posicion
            );

        });

}

/* FLECHAS */

siguienteCarrusel.addEventListener("click", function () {

    siguienteImagen();

    activarCarrusel();

});

anteriorCarrusel.addEventListener("click", function () {

    anteriorImagen();

    activarCarrusel();

});

/* EFECTO DE MOVIMIENTO 3D */

carrusel.addEventListener("mousemove", function (evento) {

    if (reducirMovimiento.matches) {

        return;

    }

    const posicionTarjeta = carrusel.getBoundingClientRect();

    const x = evento.clientX - posicionTarjeta.left;

    const y = evento.clientY - posicionTarjeta.top;

    const centroX = posicionTarjeta.width / 2;

    const centroY = posicionTarjeta.height / 2;

    const rotacionX = ((y - centroY) / centroY) * -3;

    const rotacionY = ((x - centroX) / centroX) * 3;

    carrusel.style.setProperty(
        "--rotacion-x",
        `${rotacionX}deg`
    );

    carrusel.style.setProperty(
        "--rotacion-y",
        `${rotacionY}deg`
    );

    carrusel.style.setProperty(
        "--elevacion",
        "-6px"
    );

});

carrusel.addEventListener("mouseleave", function () {

    carrusel.style.setProperty("--rotacion-x", "0deg");

    carrusel.style.setProperty("--rotacion-y", "0deg");

    carrusel.style.setProperty("--elevacion", "0px");

});

/* MOVIMIENTO ENTRE PESTAÑAS */

document.addEventListener("visibilitychange", function () {

    if (document.hidden) {

        detenerCarrusel();

    } else {

        activarCarrusel();

    }

});

reducirMovimiento.addEventListener("change", function () {

    if (reducirMovimiento.matches) {

        pausado = true;

        detenerCarrusel();

        actualizarBotonPausa();

    }

});

/* INICIAR CARRUSEL */

anteriorCarrusel.hidden = false;

siguienteCarrusel.hidden = false;

crearIndicadores();

mostrarImagen();

actualizarBotonPausa();

activarCarrusel();