const listaProductos = document.getElementById("listaProductos");

const buscarProducto = document.getElementById("buscarProducto");

let productos = [];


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
        "../../Modelo/gestionarProductos.php?filtro=administrador",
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


async function cargarProductos(){

    try{

        const resultado = await solicitarApi("GET");

        productos = resultado.productos;

        filtrarProductos();

        mostrarIndicadores();

    }catch(error){

        alert(error.message);

    }

}


function mostrarProductos(productosFiltrados){

    listaProductos.replaceChildren();

    if(productosFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 8;

        celda.textContent = "No se encontraron productos";

        fila.appendChild(celda);

        listaProductos.appendChild(fila);

        return;

    }

    productosFiltrados.forEach(producto => {

        const fila = document.createElement("tr");


        // ID

        const id = document.createElement("td");

        id.textContent = producto.id_producto;


        // IMAGEN

        const imagenCelda = document.createElement("td");

        if(producto.imagen_url){

            const imagen = document.createElement("img");

            imagen.className = "producto-img";

            imagen.src = producto.imagen_url;

            imagen.alt = producto.nombre;

            imagen.addEventListener("error", function(){

                imagenCelda.textContent = "Sin imagen";

            });

            imagenCelda.appendChild(imagen);

        }else{

            imagenCelda.textContent = "Sin imagen";

        }


        // PRODUCTO

        const nombre = document.createElement("td");

        nombre.textContent = producto.nombre;


        // CATEGORIA

        const categoria = document.createElement("td");

        categoria.textContent = producto.nombre_categoria;


        // PROVEEDOR

        const proveedor = document.createElement("td");

        proveedor.textContent =
            producto.nombre_proveedor ?? "Sin proveedor asignado";


        // PRECIO

        const precio = document.createElement("td");

        precio.textContent = "$ " +
            Number(producto.precio_venta).toLocaleString("es-CO");


        // STOCK

        const stock = document.createElement("td");

        stock.textContent = producto.stock;


        // ACCIONES

        const acciones = document.createElement("td");

        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.className = "panel-btn danger";

        botonEliminar.innerHTML = '<i class="bi bi-trash"></i>';

        botonEliminar.title = "Eliminar producto";

        botonEliminar.addEventListener("click", function(){

            eliminarProducto(producto.id_producto);

        });

        acciones.appendChild(botonEliminar);


        fila.appendChild(id);
        fila.appendChild(imagenCelda);
        fila.appendChild(nombre);
        fila.appendChild(categoria);
        fila.appendChild(proveedor);
        fila.appendChild(precio);
        fila.appendChild(stock);
        fila.appendChild(acciones);

        listaProductos.appendChild(fila);

    });

}


function mostrarIndicadores(){

    let stockBajo = 0;

    let agotados = 0;

    productos.forEach(producto => {

        if(Number(producto.stock) <= Number(producto.stock_minimo)){

            stockBajo++;

        }

        if(Number(producto.stock) === 0){

            agotados++;

        }

    });

    document.getElementById("totalProductos").textContent =
        productos.length;

    document.getElementById("totalStockBajo").textContent =
        stockBajo;

    document.getElementById("totalAgotados").textContent =
        agotados;

}


function filtrarProductos(){

    const busqueda = buscarProducto.value.toLowerCase().trim();

    const filtrados = productos.filter(producto => {

        const proveedor = producto.nombre_proveedor ?? "";

        return producto.nombre.toLowerCase().includes(busqueda) ||

               producto.nombre_categoria.toLowerCase().includes(busqueda) ||

               proveedor.toLowerCase().includes(busqueda);

    });

    mostrarProductos(filtrados);

}


async function eliminarProducto(idProducto){

    if(!confirm("¿Está seguro de eliminar este producto?")){

        return;

    }

    try{

        const resultado = await solicitarApi("DELETE", {

            id_producto: idProducto

        });

        alert(resultado.mensaje);

        await cargarProductos();

    }catch(error){

        alert(error.message);

    }

}


buscarProducto.addEventListener("input", filtrarProductos);

cargarProductos();