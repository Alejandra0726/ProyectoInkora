(function () {

    "use strict";


    /* ==========================================
       SOLICITAR INFORMACION A LA API
    ========================================== */

    async function solicitarApi(filtro) {

        const respuesta = await fetch(

            "../../Modelo/gestionarProductos.php?filtro=" + filtro,

            {

                method: "GET",

                credentials: "same-origin",

                cache: "no-store"

            }

        );


        if (respuesta.status === 401) {

            window.location.href = "../Account/Login.html";

            return null;

        }


        if (respuesta.status === 403) {

            window.location.href =
                "../Account/AccesoDenegado.html";

            return null;

        }


        const resultado = await respuesta.json();


        if (!respuesta.ok || !resultado.success) {

            throw new Error(

                resultado.mensaje ||

                "Error al consultar el proveedor"

            );

        }


        return resultado;

    }


    /* ==========================================
       ACTUALIZAR ELEMENTOS HTML
    ========================================== */

    function escribir(id, valor) {

        const elemento = document.getElementById(id);

        if (elemento) {

            elemento.textContent = valor;

        }

    }


    /* ==========================================
       ACTUALIZAR BARRAS DE INVENTARIO
    ========================================== */

    function actualizarBarra(id, cantidad, total) {

        const barra = document.getElementById(id);


        if (!barra) {

            return;

        }


        const porcentaje = total > 0

            ? cantidad / total * 100

            : 0;


        barra.style.width = porcentaje + "%";

        barra.title = porcentaje.toFixed(1) + "%";

    }


    /* ==========================================
       CALCULAR INDICADORES REALES
    ========================================== */

    function mostrarIndicadores(productos) {

        let disponibles = 0;

        let stockBajo = 0;

        let agotados = 0;

        let unidades = 0;

        let sinClasificar = 0;


        productos.forEach(producto => {

            if (

                producto.stock == null ||

                producto.stock === ""

            ) {

                sinClasificar++;

                return;

            }


            const stock = Number(producto.stock);


            const stockMinimo = Number(

                producto.stock_minimo

            );


            if (!Number.isFinite(stock) || stock < 0) {

                sinClasificar++;

                return;

            }


            unidades += stock;


            if (stock === 0) {

                agotados++;

            } else if (

                producto.stock_minimo == null ||

                producto.stock_minimo === "" ||

                !Number.isFinite(stockMinimo) ||

                stockMinimo < 0

            ) {

                sinClasificar++;

            } else if (stock <= stockMinimo) {

                stockBajo++;

            } else {

                disponibles++;

            }

        });


        /* ==========================================
           ACTUALIZAR TARJETAS DE INDICADORES
        ========================================== */

        escribir(

            "totalProductosProveedor",

            productos.length

        );


        escribir(

            "totalStockBajoProveedor",

            stockBajo

        );


        escribir(

            "totalUnidadesProveedor",

            unidades

        );


        escribir(

            "totalAgotadosProveedor",

            agotados

        );


        /* ==========================================
           ACTUALIZAR CANTIDADES DEL INVENTARIO
        ========================================== */

        escribir(

            "cantidadDisponible",

            disponibles

        );


        escribir(

            "cantidadStockBajo",

            stockBajo

        );


        escribir(

            "cantidadAgotado",

            agotados

        );


        /* ==========================================
           ACTUALIZAR GRAFICAS DE INVENTARIO
           SECCION CORREGIDA
        ========================================== */

        actualizarBarra(

            "barraDisponible",

            disponibles,

            productos.length

        );


        actualizarBarra(

            "barraStockBajo",

            stockBajo,

            productos.length

        );


        actualizarBarra(

            "barraAgotado",

            agotados,

            productos.length

        );


        /* ==========================================
           AVISOS DEL INVENTARIO
        ========================================== */

        const aviso = document.getElementById(

            "avisoInventarioProveedor"

        );


        if (aviso) {

            aviso.hidden = sinClasificar === 0;


            aviso.textContent =

                `${sinClasificar} productos sin información suficiente de stock.`;

        }

    }


    /* ==========================================
       CARGAR DASHBOARD DEL PROVEEDOR
    ========================================== */

    async function cargarDashboard() {

        const mensaje = document.getElementById(

            "mensajeCatalogoProveedor"

        );


        try {

            if (!window.InkoraProveedorVisual) {

                throw new Error(

                    "No se encontró ProveedorVisual.js"

                );

            }


            /* CONSULTAR PRODUCTOS DEL PROVEEDOR */

            const resultado = await solicitarApi(

                "misProductos"

            );


            if (!resultado) {

                return;

            }


            if (!Array.isArray(resultado.productos)) {

                throw new Error(

                    "La respuesta no contiene el catálogo"

                );

            }


            const productos = resultado.productos;


            /* IDENTIFICAR PROVEEDOR AUTENTICADO */

            const proveedor =

                typeof resultado.proveedor === "string"

                    ? {

                        nombre: resultado.proveedor

                    }

                    : resultado.proveedor;


            /* ACTUALIZAR IDENTIDAD Y CATALOGO */

            window.InkoraProveedorVisual.actualizar({

                proveedor: proveedor,

                productos: productos

            });


            /* ACTUALIZAR INDICADORES */

            mostrarIndicadores(productos);


        } catch (error) {

            console.error(error);


            if (mensaje) {

                mensaje.hidden = false;


                mensaje.textContent =

                    "No se pudo cargar el catálogo: " +

                    error.message;

            }

        }

    }


    /* ==========================================
       INICIALIZAR DASHBOARD
    ========================================== */

    cargarDashboard();

})();