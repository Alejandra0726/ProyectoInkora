(function () {

    "use strict";

    const listaProductos = document.getElementById("listaProductos");

    const destacados = document.getElementById("productosDestacados");

    const buscarProducto = document.getElementById("buscarProducto");

    const filtroCategoria = document.getElementById("filtroCategoria");

    const filtroProveedor = document.getElementById("filtroProveedor");

    const filtroOrden = document.getElementById("filtroOrden");

    const cantidadProductos = document.getElementById("cantidadProductos");

    const mensajeProductos = document.getElementById("mensajeProductos");

    const mensajeDestacados = document.getElementById("mensajeDestacados");

    if (!listaProductos && !destacados) {
        return;
    }

    let productos = [];

    const parametros = new URLSearchParams(window.location.search);

    const coleccion = parametros.get("coleccion") || "todos";


    /* =========================================
       PORTADAS Y COLECCIONES
    ========================================= */

    const colecciones = {

        todos: {

            titulo: "Todo lo que imaginas.",

            descripcion:
                "Descubre nuestra colección completa de productos para estudiar, trabajar y crear.",

            imagen: "escolar.webp",

            palabras: []

        },

        escolar: {

            titulo: "Mundo escolar",

            descripcion:
                "Encuentra todo lo que necesitas para aprender y alcanzar nuevas metas.",

            imagen: "escolar.webp",

            palabras: [
                "escolar",
                "cuaderno",
                "lapiz",
                "lapices",
                "estuche",
                "borrador",
                "regla",
                "tajalapiz",
                "sacapuntas"
            ]

        },

        oficina: {

            titulo: "Transforma tu espacio.",

            descripcion:
                "Organiza tu escritorio y descubre nuevas formas de trabajar.",

            imagen: "oficina.webp",

            palabras: [
                "oficina",
                "archivo",
                "carpeta",
                "grapadora",
                "perforadora",
                "organizador"
            ]

        },

        creatividad: {

            titulo: "Crea sin límites.",

            descripcion:
                "Dale vida a tus ideas con nuestros materiales de arte y creatividad.",

            imagen: "creatividad.webp",

            palabras: [
                "arte",
                "creatividad",
                "colores",
                "pintura",
                "manualidades",
                "acuarela",
                "pincel",
                "marcador",
                "resaltador"
            ]

        },

        regalos: {

            titulo: "Detalles que inspiran.",

            descripcion:
                "Encuentra pequeños detalles para crear grandes momentos.",

            imagen: "regalos.webp",

            palabras: [
                "regalo",
                "detalle",
                "peluche",
                "tarjeta",
                "decoracion"
            ]

        }

    };


    /* =========================================
       SOLICITUDES AL SERVIDOR
    ========================================= */

    async function solicitarApi(metodo, datos, archivo) {

        const opciones = {

            method: metodo,

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",

            cache: "no-store"

        };

        if (datos) {

            opciones.body = JSON.stringify(datos);

        }

        const respuesta = await fetch(
            "../../Modelo/" + archivo,
            opciones
        );

        const resultado = await respuesta.json();

        if (respuesta.status === 401) {

            window.location.href = "../Account/Login.html";

            throw new Error("Debes iniciar sesión");

        }

        if (!respuesta.ok || !resultado.success) {

            throw new Error(
                resultado.mensaje ||
                "No fue posible completar la solicitud."
            );

        }

        return resultado;

    }


    /* =========================================
       NORMALIZAR TEXTOS
    ========================================= */

    function normalizar(valor) {

        return String(valor || "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim();

    }


    /* =========================================
       FORMATEAR PRECIOS
    ========================================= */

    function formatearPrecio(precio) {

        return Number(precio).toLocaleString("es-CO", {

            style: "currency",

            currency: "COP",

            maximumFractionDigits: 2

        });

    }


    /* =========================================
       MOSTRAR PORTADA CORRESPONDIENTE
    ========================================= */

    function actualizarPortada() {

        const titulo = document.getElementById(
            "shopTituloCatalogo"
        );

        const descripcion = document.getElementById(
            "shopDescripcionCatalogo"
        );

        const imagen = document.getElementById(
            "shopImagenCatalogo"
        );

        const proveedor = parametros.get("proveedor");

        const portada = colecciones[coleccion] ||
            colecciones.todos;


        if (titulo) {

            titulo.textContent = proveedor

                ? "Descubre " + proveedor

                : portada.titulo;

        }


        if (descripcion) {

            descripcion.textContent = portada.descripcion;

        }


        if (imagen) {

            imagen.src =
                "../../Assets/img/carrusel/" +
                portada.imagen;

            imagen.alt = portada.titulo;

        }

    }


    /* =========================================
       FILTRAR POR COLECCION
    ========================================= */

    function coincideColeccion(producto) {

        // Todos los productos no aplica ningún filtro
        // de colección.

        if (coleccion === "todos" || !colecciones[coleccion]) {

            return true;

        }

        const texto = normalizar([

            producto.nombre_categoria,

            producto.nombre,

            producto.descripcion

        ].filter(Boolean).join(" "));


        return colecciones[coleccion].palabras.some(

            palabra => texto.includes(palabra)

        );

    }


    /* =========================================
       CARGAR PRODUCTOS REALES
    ========================================= */

    async function cargarProductos() {

        try {

            const resultado = await solicitarApi(

                "GET",

                null,

                "gestionarProductos.php"

            );

            productos = Array.isArray(resultado.productos)

                ? resultado.productos

                : [];


            if (listaProductos) {

                cargarFiltros();

                aplicarParametros();

                filtrarProductos();

            }


            if (destacados) {

                mostrarDestacados();

            }

        } catch (error) {

            if (mensajeProductos) {

                mensajeProductos.textContent = error.message;

            }

            if (mensajeDestacados) {

                mensajeDestacados.textContent = error.message;

            }

            if (cantidadProductos) {

                cantidadProductos.textContent =
                    "No fue posible cargar los productos.";

            }

        }

    }


    /* =========================================
       CARGAR CATEGORIAS Y PROVEEDORES
    ========================================= */

    function cargarFiltros() {

        if (filtroCategoria) {

            filtroCategoria.innerHTML =
                '<option value="">Todas las categorías</option>';


            const categorias = [

                ...new Set(

                    productos

                        .map(producto => producto.nombre_categoria)

                        .filter(Boolean)

                )

            ].sort((a, b) => a.localeCompare(b, "es"));


            categorias.forEach(categoria => {

                const opcion = document.createElement("option");

                opcion.value = categoria;

                opcion.textContent = categoria;

                filtroCategoria.appendChild(opcion);

            });

        }


        if (filtroProveedor) {

            filtroProveedor.innerHTML =
                '<option value="">Todas las marcas</option>';


            const proveedores = [

                ...new Set(

                    productos

                        .map(producto => producto.nombre_proveedor)

                        .filter(Boolean)

                )

            ].sort((a, b) => a.localeCompare(b, "es"));


            proveedores.forEach(proveedor => {

                const opcion = document.createElement("option");

                opcion.value = proveedor;

                opcion.textContent = proveedor;

                filtroProveedor.appendChild(opcion);

            });

        }

    }


    /* =========================================
       APLICAR PARAMETROS DE NAVEGACION
    ========================================= */

    function aplicarParametros() {

        if (buscarProducto) {

            buscarProducto.value =
                parametros.get("q") || "";

        }


        const proveedor = parametros.get("proveedor");

        if (proveedor && filtroProveedor) {

            const opcion = Array.from(
                filtroProveedor.options
            ).find(elemento =>

                normalizar(elemento.value) ===
                normalizar(proveedor)

            );

            if (opcion) {

                filtroProveedor.value = opcion.value;

            } else if (buscarProducto) {

                buscarProducto.value = proveedor;

            }

        }

    }


    /* =========================================
       CREAR TARJETA COMERCIAL
    ========================================= */

    function crearTarjeta(producto) {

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
                        class="producto-boton">

                    <i class="bi bi-bag-plus"></i>

                    Agregar al carrito

                </button>

            </div>

        `;


        tarjeta.querySelector(".producto-categoria")
            .textContent = [

                producto.nombre_proveedor,

                producto.nombre_categoria

            ].filter(Boolean).join(" · ");


        tarjeta.querySelector(".producto-nombre")
            .textContent = producto.nombre;


        tarjeta.querySelector(".producto-descripcion")
            .textContent =

                producto.descripcion ||

                "Descubre este producto en INKORA.";


        tarjeta.querySelector(".producto-precio")
            .textContent = formatearPrecio(
                producto.precio_venta
            );


        /* EXISTENCIAS */

        const stock = tarjeta.querySelector(
            ".producto-stock"
        );

        const boton = tarjeta.querySelector(
            ".producto-boton"
        );

        const disponible = Number(producto.stock) > 0;


        if (disponible) {

            stock.className = "stock-disponible";

            stock.textContent =
                producto.stock + " unidades disponibles";

        } else {

            stock.className = "stock-agotado";

            stock.textContent = "Producto agotado";

            boton.disabled = true;

            boton.textContent = "Agotado";

        }


        /* IMAGEN DEL PRODUCTO */

        const contenedorImagen = tarjeta.querySelector(
            ".producto-imagen"
        );


        function mostrarIcono() {

            contenedorImagen.innerHTML =
                '<i class="bi bi-box-seam"></i>';

        }


        if (producto.imagen_url) {

            const imagen = document.createElement("img");

            const ruta = producto.imagen_url.trim();

            if (/^https?:\/\//i.test(ruta)) {

                imagen.src = ruta;

            } else {

                const nombreImagen = ruta
                    .split(/[\\/]/)
                    .pop();

                imagen.src =
                    "../../Assets/img/" +
                    encodeURIComponent(nombreImagen);

            }

            imagen.alt = producto.nombre;

            imagen.loading = "lazy";

            imagen.addEventListener(
                "error",
                mostrarIcono
            );

            contenedorImagen.appendChild(imagen);

        } else {

            mostrarIcono();

        }


        /* AGREGAR AL CARRITO */

        boton.addEventListener("click", async function () {

            if (boton.disabled) {

                return;

            }

            boton.disabled = true;

            boton.innerHTML = `

                <i class="bi bi-hourglass-split"></i>

                Agregando...

            `;

            try {

                await solicitarApi(

                    "POST",

                    {

                        id_producto: producto.id_producto,

                        cantidad: 1

                    },

                    "gestionarCarrito.php"

                );


                boton.innerHTML = `

                    <i class="bi bi-check2-circle"></i>

                    Agregado

                `;


                window.InkoraShop?.mostrarNotificacion(

                    "Producto agregado a tu carrito."

                );


                await window.InkoraShop?.actualizarCarrito();


                await new Promise(resolve =>

                    setTimeout(resolve, 850)

                );

            } catch (error) {

                if (mensajeProductos) {

                    mensajeProductos.textContent = error.message;

                } else if (mensajeDestacados) {

                    mensajeDestacados.textContent = error.message;

                }

            } finally {

                boton.disabled = !disponible;

                boton.innerHTML = `

                    <i class="bi bi-bag-plus"></i>

                    Agregar al carrito

                `;

            }

        });


        return tarjeta;

    }


    /* =========================================
       MOSTRAR PRODUCTOS
    ========================================= */

    function mostrarProductos(datos) {

        if (!listaProductos) {

            return;

        }

        listaProductos.replaceChildren();

        if (mensajeProductos) {

            mensajeProductos.textContent = "";

        }

        if (cantidadProductos) {

            cantidadProductos.textContent =

                datos.length === 1

                    ? "1 producto encontrado"

                    : datos.length + " productos encontrados";

        }


        if (!datos.length) {

            if (mensajeProductos) {

                mensajeProductos.textContent =

                    "No encontramos productos con esos filtros.";

            }

            return;

        }


        const fragmento = document.createDocumentFragment();

        datos.forEach(producto => {

            fragmento.appendChild(
                crearTarjeta(producto)
            );

        });

        listaProductos.appendChild(fragmento);

    }


    /* =========================================
       PRODUCTOS DESTACADOS
    ========================================= */

    function mostrarDestacados() {

        if (!destacados) {

            return;

        }

        destacados.replaceChildren();


        const disponibles = productos.filter(

            producto => Number(producto.stock) > 0

        );


        if (!disponibles.length) {

            if (mensajeDestacados) {

                mensajeDestacados.textContent =

                    "Por el momento no hay productos disponibles.";

            }

            return;

        }


        disponibles.slice(0, 8).forEach(producto => {

            destacados.appendChild(
                crearTarjeta(producto)
            );

        });

    }


    /* =========================================
       FILTRAR Y ORDENAR PRODUCTOS
    ========================================= */

    function filtrarProductos() {

        const busqueda = normalizar(
            buscarProducto?.value
        );

        const categoria = filtroCategoria?.value || "";

        const proveedor = filtroProveedor?.value || "";

        const orden = filtroOrden?.value || "";


        const filtrados = productos.filter(producto => {

            const texto = normalizar([

                producto.nombre,

                producto.descripcion,

                producto.nombre_categoria,

                producto.nombre_proveedor

            ].filter(Boolean).join(" "));


            const coincideBusqueda =
                texto.includes(busqueda);


            const coincideCategoria =

                !categoria ||

                producto.nombre_categoria === categoria;


            const coincideProveedor =

                !proveedor ||

                producto.nombre_proveedor === proveedor;


            return coincideBusqueda &&

                coincideCategoria &&

                coincideProveedor &&

                coincideColeccion(producto);

        });


        /* PRECIO DE MENOR A MAYOR */

        if (orden === "menor") {

            filtrados.sort((a, b) =>

                Number(a.precio_venta) -
                Number(b.precio_venta)

            );

        }


        /* PRECIO DE MAYOR A MENOR */

        if (orden === "mayor") {

            filtrados.sort((a, b) =>

                Number(b.precio_venta) -
                Number(a.precio_venta)

            );

        }


        /* ORDEN ALFABETICO */

        if (orden === "nombre") {

            filtrados.sort((a, b) =>

                String(a.nombre).localeCompare(
                    String(b.nombre),
                    "es"
                )

            );

        }


        /* DISPONIBLES PRIMERO */

        if (orden === "disponibles") {

            filtrados.sort((a, b) =>

                Number(Number(b.stock) > 0) -

                Number(Number(a.stock) > 0)

            );

        }


        mostrarProductos(filtrados);

    }


    /* =========================================
       EVENTOS
    ========================================= */

    buscarProducto?.addEventListener(

        "input",

        filtrarProductos

    );


    filtroCategoria?.addEventListener(

        "change",

        filtrarProductos

    );


    filtroProveedor?.addEventListener(

        "change",

        filtrarProductos

    );


    filtroOrden?.addEventListener(

        "change",

        filtrarProductos

    );


    document.getElementById("btnLimpiarFiltros")
        ?.addEventListener("click", function () {

            window.location.href =
                "Catalogo.html?coleccion=todos";

        });


    /* =========================================
       INICIALIZAR
    ========================================= */

    actualizarPortada();

    cargarProductos();

})();