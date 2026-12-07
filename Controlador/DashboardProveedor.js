const productosResumen =
    document.getElementById("productosResumen");

const mensajeResumen =
    document.getElementById("mensajeResumen");

let productos = [];


async function solicitarApi(metodo){

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        }

    };

    const respuesta = await fetch(

        "../../Modelo/gestionarProductos.php?filtro=misProductos",

        opciones

    );

    const resultado = await respuesta.json();

    if(respuesta.status === 401){

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");

    }

    if(respuesta.status === 403){

        window.location.href = "../Account/AccesoDenegado.html";

        throw new Error("Acceso denegado");

    }

    if(!respuesta.ok || !resultado.success){

        throw new Error(

            resultado.mensaje || "Error en la solicitud"

        );

    }

    return resultado;

}


// CARGAR INFORMACION

async function cargarDashboard(){

    try{

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        document.getElementById("bienvenidaProveedor").textContent =

            "Bienvenido, " + resultado.proveedor;


        document.getElementById("nombreProveedor").textContent =

            resultado.proveedor;


        mostrarIndicadores();

        mostrarProductos();

    }catch(error){

        mensajeResumen.textContent = error.message;

    }

}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    let unidades = 0;

    let stockBajo = 0;

    let agotados = 0;


    productos.forEach(producto => {

        unidades += Number(producto.stock);


        if(Number(producto.stock) === 0){

            agotados++;

        }else if(Number(producto.stock) <= Number(producto.stock_minimo)){

            stockBajo++;

        }

    });


    document.getElementById("totalProductos").textContent =

        productos.length;


    document.getElementById("totalUnidades").textContent =

        unidades;


    document.getElementById("totalStockBajo").textContent =

        stockBajo;


    document.getElementById("totalAgotados").textContent =

        agotados;

}


// MOSTRAR PRODUCTOS

function mostrarProductos(){

    productosResumen.replaceChildren();


    if(productos.length === 0){

        mensajeResumen.textContent =

            "Todavía no tienes productos registrados.";

        return;

    }

    mensajeResumen.textContent = "";


    productos.slice(0, 4).forEach(producto => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "proveedor-producto";


        // IMAGEN

        const contenedorImagen = document.createElement("div");

        contenedorImagen.className = "proveedor-producto-imagen";


        if(producto.imagen_url){

            const imagen = document.createElement("img");

            imagen.src = producto.imagen_url;

            imagen.alt = producto.nombre;

            imagen.addEventListener("error", function(){

                contenedorImagen.textContent = "Sin imagen";

            });

            contenedorImagen.appendChild(imagen);

        }else{

            contenedorImagen.textContent = "Sin imagen";

        }


        // INFORMACION

        const informacion = document.createElement("div");

        informacion.className = "proveedor-producto-info";


        const nombre = document.createElement("h3");

        nombre.textContent = producto.nombre;


        const categoria = document.createElement("p");

        categoria.textContent = producto.nombre_categoria;


        const precio = document.createElement("strong");

        precio.textContent = "$ " +

            Number(producto.precio_venta).toLocaleString("es-CO");


        const stock = document.createElement("p");

        stock.textContent = "Stock: " + producto.stock;


        // ESTADO

        const estado = document.createElement("span");


        if(Number(producto.stock) === 0){

            estado.className = "estado rojo";

            estado.textContent = "Agotado";

        }else if(Number(producto.stock) <= Number(producto.stock_minimo)){

            estado.className = "estado amarillo";

            estado.textContent = "Stock bajo";

        }else{

            estado.className = "estado verde";

            estado.textContent = "Disponible";

        }


        informacion.appendChild(nombre);

        informacion.appendChild(categoria);

        informacion.appendChild(precio);

        informacion.appendChild(stock);

        informacion.appendChild(estado);


        tarjeta.appendChild(contenedorImagen);

        tarjeta.appendChild(informacion);

        productosResumen.appendChild(tarjeta);

    });

}


cargarDashboard();