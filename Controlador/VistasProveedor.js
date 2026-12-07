const menuProveedor = document.getElementById("menuProveedor");


if(menuProveedor){

    menuProveedor.innerHTML = `

        <a href="Dashboard.html" class="proveedor-marca">

            <img src="../../Assets/img/logo-inkora.png"
                 alt="INKORA">

            <div>

                <strong>INKORA</strong>

                <small>Papelería & Creatividad</small>

            </div>

        </a>


        <div class="proveedor-identidad">

            <div class="proveedor-identidad-nombre"
                 id="marcaProveedor">

                Proveedor

            </div>

            <small>PORTAL DEL PROVEEDOR</small>

        </div>


        <nav class="proveedor-menu">

            <p>MENÚ PRINCIPAL</p>

            <a href="Dashboard.html">

                <i class="bi bi-grid"></i>

                Resumen

            </a>


            <a href="Productos.html">

                <i class="bi bi-box-seam"></i>

                Mis productos

            </a>


            <a href="CrearProducto.html">

                <i class="bi bi-plus-square"></i>

                Nuevo producto

            </a>


            <a href="Precios.html">

                <i class="bi bi-tags"></i>

                Gestión de precios

            </a>


            <a href="StockBajo.html">

                <i class="bi bi-exclamation-triangle"></i>

                Stock bajo

            </a>


            <p>GESTIÓN DE REPOSICIÓN</p>


            <a href="Solicitudes.html">

                <i class="bi bi-clipboard-check"></i>

                Solicitudes

            </a>


            <a href="NuevaSolicitud.html">

                <i class="bi bi-file-earmark-plus"></i>

                Nueva solicitud

            </a>

        </nav>


        <div class="proveedor-footer">

            <strong>INKORA</strong>

            <p>Crea · Imprime · Inspira</p>

            <a href="../Account/Login.html"
               class="proveedor-salir">

                <i class="bi bi-box-arrow-left"></i>

                Volver al inicio de sesión

            </a>

            <small>© 2026 INKORA</small>

        </div>

    `;


    const paginaActual = window.location.pathname
        .split("/")
        .pop();


    const enlaces = menuProveedor.querySelectorAll("nav a");


    enlaces.forEach(enlace => {

        if(enlace.getAttribute("href") === paginaActual){

            enlace.classList.add("active");

        }

    });

}


// CONSULTAR PROVEEDOR AUTENTICADO

async function cargarIdentidadProveedor(){

    try{

        const respuesta = await fetch(

            "../../Modelo/gestionarProductos.php?filtro=proveedor"

        );

        const resultado = await respuesta.json();


        if(respuesta.status === 401){

            window.location.href = "../Account/Login.html";

            return;

        }


        if(respuesta.status === 403){

            window.location.href =
                "../Account/AccesoDenegado.html";

            return;

        }


        if(!respuesta.ok || !resultado.success){

            throw new Error(
                resultado.mensaje || "Error al consultar proveedor"
            );

        }


        const nombre = resultado.proveedor.nombre;


        const marca = document.getElementById("marcaProveedor");


        if(marca){

            marca.textContent = nombre;

        }


        const nombreProveedor =
            document.getElementById("nombreProveedor");


        if(nombreProveedor){

            nombreProveedor.textContent = nombre;

        }


        const bienvenida =
            document.getElementById("bienvenidaProveedor");


        if(bienvenida){

            bienvenida.textContent = "Bienvenido, " + nombre;

        }

    }catch(error){

        console.error(error.message);

    }

}


if(menuProveedor){

    cargarIdentidadProveedor();

}