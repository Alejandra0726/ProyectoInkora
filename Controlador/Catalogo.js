const listaProductos = document.getElementById("listaProductos");

const buscarProducto = document.getElementById("buscarProducto");

const filtroCategoria = document.getElementById("filtroCategoria");

const cantidadProductos = document.getElementById("cantidadProductos");

const mensajeProductos = document.getElementById("mensajeProductos");

let productos = [];


async function solicitarApi(metodo) {

    const opciones = {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        }
    };

    const respuesta = await fetch(
        "../../Modelo/gestionarProductos.php",
        opciones
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok || !resultado.success) {

        throw new Error(
            resultado.mensaje || "Error en la solicitud"
        );

    }

    return resultado;
}


async function cargarProductos() {

    try {

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        cargarCategorias();

        mostrarProductos(productos);

    } catch (error) {

        cantidadProductos.textContent = "";

        mensajeProductos.textContent = error.message;

    }
}


function cargarCategorias() {

    const categorias = [];

    productos.forEach(producto => {

        if (!categorias.includes(producto.nombre_categoria)) {

            categorias.push(producto.nombre_categoria);

        }

    });

    categorias.forEach(categoria => {

        const opcion = document.createElement("option");

        opcion.value = categoria;

        opcion.textContent = categoria;

        filtroCategoria.appendChild(opcion);

    });
}


function mostrarProductos(datos) {

    listaProductos.innerHTML = "";

    mensajeProductos.textContent = "";

    cantidadProductos.textContent =
        datos.length + " productos encontrados";

    if (datos.length === 0) {

        mensajeProductos.textContent =
            "No se encontraron productos.";

        return;
    }

    datos.forEach(producto => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "producto-card";

        tarjeta.innerHTML = `
            <div class="producto-imagen"></div>

            <div class="producto-informacion">

                <span class="producto-categoria"></span>

                <h3 class="producto-nombre"></h3>

                <p class="producto-descripcion"></p>

                <div class="producto-precio"></div>

                <span class="producto-stock"></span>

                <button type="button"
                        class="producto-boton"
                        disabled>

                    <i class="bi bi-cart-plus"></i>
                    Agregar al carrito

                </button>

            </div>
        `;

        tarjeta.querySelector(".producto-categoria").textContent =
            producto.nombre_categoria;

        tarjeta.querySelector(".producto-nombre").textContent =
            producto.nombre;

        tarjeta.querySelector(".producto-descripcion").textContent =
            producto.descripcion || "Sin descripcion";

        tarjeta.querySelector(".producto-precio").textContent =
            Number(producto.precio_venta).toLocaleString("es-CO", {
                style: "currency",
                currency: "COP",
                maximumFractionDigits: 2
            });

        const stock = tarjeta.querySelector(".producto-stock");

        if (Number(producto.stock) > 0) {

            stock.textContent =
                producto.stock + " unidades disponibles";

            stock.className = "stock-disponible";

        } else {

            stock.textContent = "Producto agotado";

            stock.className = "stock-agotado";

        }

        const contenedorImagen =
            tarjeta.querySelector(".producto-imagen");

        function mostrarIcono() {

            contenedorImagen.innerHTML =
                '<i class="bi bi-box-seam"></i>';

        }

        if (producto.imagen_url) {

            const imagen = document.createElement("img");

            const nombreImagen = producto.imagen_url
                .split(/[\\/]/)
                .pop();

            imagen.src =
                "../../Assets/img/" + encodeURIComponent(nombreImagen);

            imagen.alt = producto.nombre;

            imagen.addEventListener("error", mostrarIcono);

            contenedorImagen.appendChild(imagen);

        } else {

            mostrarIcono();

        }

        listaProductos.appendChild(tarjeta);

    });
}


function filtrarProductos() {

    const busqueda = buscarProducto.value.toLowerCase().trim();

    const categoria = filtroCategoria.value;

    const productosFiltrados = productos.filter(producto => {

        const coincideNombre = producto.nombre
            .toLowerCase()
            .includes(busqueda);

        const coincideCategoria =
            categoria === "" ||
            producto.nombre_categoria === categoria;

        return coincideNombre && coincideCategoria;

    });

    mostrarProductos(productosFiltrados);
}


buscarProducto.addEventListener("input", filtrarProductos);

filtroCategoria.addEventListener("change", filtrarProductos);

cargarProductos();