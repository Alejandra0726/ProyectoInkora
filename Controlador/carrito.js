const listaCarrito = document.getElementById("listaCarrito");

const mensajeCarrito = document.getElementById("mensajeCarrito");

const cantidadProductosCarrito =
    document.getElementById("cantidadProductosCarrito");

const selectorMetodo = document.getElementById("id_metodo");

const selectorCliente = document.getElementById("id_cliente");

const formularioCompra = document.getElementById("FormCompra");

const btnContinuar = document.getElementById("btnContinuar");

let productos = [];

let carritoActual = null;

let procesando = false;


async function solicitarApi(metodo, datos, archivo){

    const opciones = {

        method: metodo,

        headers: {
            "Content-Type": "application/json"
        },

        cache: "no-store"
    };

    if(datos){

        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(
        "../../Modelo/" + archivo,
        opciones
    );

    const resultado = await respuesta.json();

    if(respuesta.status === 401){

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");
    }

    if(!respuesta.ok || !resultado.success){

        throw new Error(
            resultado.mensaje || "Error en la solicitud"
        );
    }

    return resultado;
}


function formatearPrecio(precio){

    return Number(precio).toLocaleString("es-CO", {

        style: "currency",
        currency: "COP",
        maximumFractionDigits: 2
    });
}


async function cargarCarrito(){

    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCarrito.php"
        );

        productos = resultado.productos;

        carritoActual = resultado.carrito;

        if(selectorCliente){

            selectorCliente.value = carritoActual
                ? carritoActual.id_cliente || ""
                : "";
        }

        mensajeCarrito.textContent = "";

        mostrarCarrito();

        calcularTotales();

        validarCompra();

    }catch(error){

        productos = [];

        carritoActual = null;

        mensajeCarrito.textContent = error.message;

        listaCarrito.innerHTML = "";

        calcularTotales();

        validarCompra();
    }
}


function mostrarCarrito(){

    listaCarrito.innerHTML = "";

    cantidadProductosCarrito.textContent =
        productos.length + " productos diferentes";

    if(productos.length === 0){

        const mensaje = document.createElement("p");

        mensaje.className = "carrito-vacio";

        mensaje.textContent = "Tu carrito está vacío";

        listaCarrito.appendChild(mensaje);

        return;
    }

    productos.forEach(producto => {

        const articulo = document.createElement("article");

        articulo.className = "nuevo-carrito-item";

        articulo.innerHTML = `

            <img class="imagen-carrito" alt="">

            <div class="nuevo-carrito-info">

                <h3 class="nombre-carrito"></h3>

                <p class="categoria-carrito"></p>

                <p class="precio-carrito"></p>

                <div class="nueva-cantidad">

                    <button type="button" class="menos">
                        −
                    </button>

                    <span class="cantidad-actual"></span>

                    <button type="button" class="mas">
                        +
                    </button>

                </div>

                <button type="button" class="carrito-eliminar">

                    <i class="bi bi-trash"></i>

                    Eliminar

                </button>

                <p class="carrito-advertencia"></p>

            </div>

            <strong class="subtotal-producto"></strong>
        `;


        // IMAGEN

        const imagen = articulo.querySelector(".imagen-carrito");

        const ruta = producto.imagen_url || "";

        imagen.alt = producto.nombre;

        if(ruta.startsWith("http://") ||
           ruta.startsWith("https://")){

            imagen.src = ruta;

        }else if(ruta !== ""){

            imagen.src = "../../Assets/img/" +

                encodeURIComponent(
                    ruta.split(/[\\/]/).pop()
                );

        }else{

            imagen.src = "../../Assets/img/logo-inkora.png";
        }

        imagen.addEventListener("error", function(){

            imagen.src = "../../Assets/img/logo-inkora.png";

        }, {once: true});


        // INFORMACION

        articulo.querySelector(".nombre-carrito").textContent =
            producto.nombre;

        articulo.querySelector(".categoria-carrito").textContent =
            producto.nombre_categoria;

        articulo.querySelector(".precio-carrito").textContent =

            "Precio unitario: " +

            formatearPrecio(producto.precio_unitario);

        articulo.querySelector(".cantidad-actual").textContent =
            producto.cantidad;

        articulo.querySelector(".subtotal-producto").textContent =
            formatearPrecio(producto.subtotal);


        // BOTONES

        const menos = articulo.querySelector(".menos");

        const mas = articulo.querySelector(".mas");

        const eliminar =
            articulo.querySelector(".carrito-eliminar");

        menos.disabled =

            procesando ||

            Number(producto.cantidad) <= 1;

        mas.disabled =

            procesando ||

            Number(producto.cantidad) >= Number(producto.stock);

        eliminar.disabled = procesando;


        menos.addEventListener("click", function(){

            actualizarCantidad(

                producto.id_producto,

                Number(producto.cantidad) - 1
            );
        });


        mas.addEventListener("click", function(){

            actualizarCantidad(

                producto.id_producto,

                Number(producto.cantidad) + 1
            );
        });


        eliminar.addEventListener("click", function(){

            eliminarProducto(producto.id_producto);
        });


        if(Number(producto.cantidad) > Number(producto.stock)){

            articulo.querySelector(
                ".carrito-advertencia"
            ).textContent =

                "Solo quedan " + producto.stock +

                " unidades disponibles";
        }

        listaCarrito.appendChild(articulo);
    });
}


function calcularTotales(){

    let unidades = 0;

    let subtotal = 0;

    productos.forEach(producto => {

        unidades += Number(producto.cantidad);

        subtotal += Number(producto.subtotal);
    });

    document.getElementById("totalUnidades").textContent =
        unidades;

    document.getElementById("subtotal").textContent =
        formatearPrecio(subtotal);

    document.getElementById("total").textContent =
        formatearPrecio(subtotal);
}


async function actualizarCantidad(idProducto, cantidad){

    if(procesando){
        return;
    }

    procesando = true;

    mostrarCarrito();
    validarCompra();

    try{

        const datos = {

            id_producto: idProducto,

            cantidad: cantidad
        };

        await solicitarApi(

            "PUT",

            datos,

            "gestionarCarrito.php"
        );

        await cargarCarrito();

    }catch(error){

        alert(error.message);

        await cargarCarrito();

    }finally{

        procesando = false;

        mostrarCarrito();

        validarCompra();
    }
}


async function eliminarProducto(idProducto){

    if(procesando){
        return;
    }

    if(!confirm("¿Deseas eliminar este producto?")){
        return;
    }

    procesando = true;

    mostrarCarrito();

    validarCompra();

    try{

        await solicitarApi(

            "DELETE",

            {
                id_producto: idProducto
            },

            "gestionarCarrito.php"
        );

        await cargarCarrito();

    }catch(error){

        alert(error.message);

        await cargarCarrito();

    }finally{

        procesando = false;

        mostrarCarrito();

        validarCompra();
    }
}


async function cargarMetodosPago(){

    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCompras.php"
        );

        selectorMetodo.innerHTML =

            '<option value="">Selecciona un método</option>';

        resultado.metodos.forEach(metodo => {

            const opcion = document.createElement("option");

            opcion.value = metodo.id_metodo;

            opcion.textContent = selectorCliente

                ? metodo.nombre_metodo

                : metodo.nombre_metodo + " contra entrega";

            selectorMetodo.appendChild(opcion);
        });

    }catch(error){

        mensajeCarrito.textContent = error.message;
    }
}


function validarCompra(){

    let valido =

        carritoActual &&

        productos.length > 0 &&

        selectorMetodo.value !== "" &&

        !procesando;

    productos.forEach(producto => {

        if(Number(producto.cantidad) < 1 ||

           Number(producto.cantidad) > Number(producto.stock)){

            valido = false;
        }
    });

    if(selectorCliente){

        if(!carritoActual || !carritoActual.id_cliente){

            valido = false;
        }

        selectorCliente.disabled = procesando;
    }

    btnContinuar.disabled = !valido;
}


async function confirmarCompra(evento){

    evento.preventDefault();

    if(procesando || btnContinuar.disabled){

        return;
    }

    if(!confirm("¿Deseas confirmar la compra?")){

        return;
    }

    procesando = true;

    mostrarCarrito();

    validarCompra();

    try{

        const datos = {

            id_carrito: carritoActual.id_carrito,

            id_metodo: selectorMetodo.value
        };

        const resultado = await solicitarApi(

            "POST",

            datos,

            "gestionarCompras.php"
        );

        const compraRealizada =
            document.getElementById("compraRealizada");

        document.getElementById("numeroVenta").textContent =
            resultado.id_venta;

        document.getElementById("numeroFactura").textContent =
            resultado.numero_factura;

        document.getElementById("totalCompra").textContent =
            formatearPrecio(resultado.total);

        compraRealizada.hidden = false;

        formularioCompra.reset();

        await cargarCarrito();

        compraRealizada.scrollIntoView({

            behavior: "smooth"
        });

    }catch(error){

        alert(error.message);

        await cargarCarrito();

    }finally{

        procesando = false;

        mostrarCarrito();

        validarCompra();
    }
}


// CLIENTES PARA VENTAS PRESENCIALES

async function cargarClientes(){

    try{

        const resultado = await solicitarApi(

            "GET",

            null,

            "gestionarCarrito.php?filtro=clientes"
        );

        selectorCliente.innerHTML =

            '<option value="">Selecciona un cliente</option>';

        resultado.clientes.forEach(cliente => {

            const opcion = document.createElement("option");

            opcion.value = cliente.id_cliente;

            opcion.textContent =

                cliente.nombre + " " +

                (cliente.apellido || "") + " - " +

                cliente.documento;

            selectorCliente.appendChild(opcion);
        });

    }catch(error){

        mensajeCarrito.textContent = error.message;
    }
}


async function asignarCliente(){

    if(procesando){
        return;
    }

    if(selectorCliente.value === ""){

        await cargarCarrito();

        return;
    }

    procesando = true;

    mostrarCarrito();
    validarCompra();

    try{

        await solicitarApi(

            "PUT",

            {
                id_cliente: selectorCliente.value
            },

            "gestionarCarrito.php?filtro=cliente"
        );

        await cargarCarrito();

    }catch(error){

        alert(error.message);

        await cargarCarrito();

    }finally{

        procesando = false;

        mostrarCarrito();

        validarCompra();
    }
}


async function iniciarCarrito(){

    if(selectorCliente){

        await cargarClientes();

        selectorCliente.addEventListener(
            "change",
            asignarCliente
        );
    }

    await cargarCarrito();

    await cargarMetodosPago();

    validarCompra();
}


selectorMetodo.addEventListener("change", validarCompra);

formularioCompra.addEventListener("submit", confirmarCompra);

iniciarCarrito();