const formularioSolicitud = document.getElementById("FormSolicitud");
const selectorProducto = document.getElementById("id_producto");
const btnEnviar = document.getElementById("btnEnviar");
const btnAgregarProducto = document.getElementById("btnAgregarProducto");
const mensajeSolicitud = document.getElementById("mensajeSolicitud");
const campoCantidad = document.getElementById("cantidad");
const tablaSeleccionados = document.getElementById("productosSeleccionados");

let productos = [];
let seleccionados = [];
let enviando = false;


// SOLICITAR API

async function solicitarApi(metodo, datos){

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

    let url = "../../Modelo/gestionarSolicitudes.php";

    if(metodo === "GET"){
        url = "../../Modelo/gestionarProductos.php?filtro=misProductos";
    }

    const respuesta = await fetch(url, opciones);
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


// CARGAR PRODUCTOS

async function cargarProductos(){

    try{

        const resultado = await solicitarApi("GET");

        document.getElementById("proveedor").value =
            resultado.proveedor;

        productos = resultado.productos.filter(producto => {

            return Number(producto.stock) <=
                   Number(producto.stock_minimo);

        });

        actualizarSelector();

        const datos = sessionStorage.getItem(
            "productoReposicion"
        );

        sessionStorage.removeItem("productoReposicion");

        if(datos){

            const producto = JSON.parse(datos);

            selectorProducto.value = producto.id_producto;

            if(selectorProducto.selectedIndex === -1){
                selectorProducto.value = "";
            }
        }

        mostrarExistencias();
        mostrarProductosSeleccionados();

        if(productos.length === 0){

            mensajeSolicitud.textContent =
                "No tienes productos que necesiten reposición.";
        }

    }catch(error){

        mensajeSolicitud.textContent = error.message;

    }
}


// ACTUALIZAR SELECTOR

function actualizarSelector(){

    selectorProducto.replaceChildren();

    const opcionInicial = document.createElement("option");

    opcionInicial.value = "";
    opcionInicial.textContent = "Selecciona un producto";

    selectorProducto.appendChild(opcionInicial);

    productos.forEach(producto => {

        const repetido = seleccionados.some(seleccionado => {

            return seleccionado.id_producto ===
                   Number(producto.id_producto);

        });

        if(!repetido){

            const opcion = document.createElement("option");

            opcion.value = producto.id_producto;
            opcion.textContent = producto.nombre;

            selectorProducto.appendChild(opcion);
        }

    });

    selectorProducto.value = "";
}


// MOSTRAR EXISTENCIAS

function mostrarExistencias(){

    const producto = productos.find(producto => {

        return Number(producto.id_producto) ===
               Number(selectorProducto.value);

    });

    document.getElementById("stockActual").value =
        producto ? producto.stock : "";

    document.getElementById("stockMinimo").value =
        producto ? producto.stock_minimo : "";

    actualizarBotones();
}


// VALIDAR CANTIDAD

function validarCantidad(cantidad){

    return Number.isInteger(Number(cantidad)) &&
           Number(cantidad) > 0 &&
           Number(cantidad) <= 2147483647;
}


// ACTUALIZAR BOTONES

function actualizarBotones(){

    const limiteAlcanzado = seleccionados.length >= 3;

    selectorProducto.disabled =
        enviando || limiteAlcanzado;

    campoCantidad.disabled =
        enviando || limiteAlcanzado;

    btnAgregarProducto.disabled =
        enviando ||
        limiteAlcanzado ||
        selectorProducto.value === "";

    btnEnviar.disabled =
        enviando || seleccionados.length === 0;

    document.getElementById("observacion").disabled =
        enviando;
}


// AGREGAR PRODUCTO

function agregarProducto(){

    if(enviando){
        return;
    }

    try{

        mensajeSolicitud.textContent = "";

        if(seleccionados.length >= 3){

            throw new Error(
                "Solo puedes agregar máximo tres productos."
            );
        }

        const producto = productos.find(producto => {

            return Number(producto.id_producto) ===
                   Number(selectorProducto.value);

        });

        if(!producto){

            throw new Error("Selecciona un producto.");
        }

        if(!validarCantidad(campoCantidad.value)){

            throw new Error(
                "Ingresa una cantidad entera mayor que cero."
            );
        }

        const repetido = seleccionados.some(seleccionado => {

            return seleccionado.id_producto ===
                   Number(producto.id_producto);

        });

        if(repetido){

            throw new Error(
                "Este producto ya está agregado."
            );
        }

        seleccionados.push({

            id_producto: Number(producto.id_producto),

            nombre: producto.nombre,

            cantidad: Number(campoCantidad.value)

        });

        campoCantidad.value = "";

        actualizarSelector();
        mostrarExistencias();
        mostrarProductosSeleccionados();

    }catch(error){

        mensajeSolicitud.textContent = error.message;

    }
}


// MOSTRAR PRODUCTOS SELECCIONADOS

function mostrarProductosSeleccionados(){

    tablaSeleccionados.replaceChildren();

    if(seleccionados.length === 0){

        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 3;

        celda.textContent =
            "Todavía no has agregado productos.";

        fila.appendChild(celda);

        tablaSeleccionados.appendChild(fila);
    }

    seleccionados.forEach(producto => {

        const fila = document.createElement("tr");


        // NOMBRE DEL PRODUCTO

        const nombre = document.createElement("td");

        nombre.textContent = producto.nombre;


        // CANTIDAD FIJA NO EDITABLE

        const cantidadCelda = document.createElement("td");

        const cantidadTexto = document.createElement("span");

        cantidadTexto.className = "cantidad-solicitud";

        cantidadTexto.textContent = producto.cantidad;

        cantidadCelda.appendChild(cantidadTexto);


        // BOTON QUITAR PRODUCTO

        const acciones = document.createElement("td");

        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.className =
            "boton-quitar-solicitud";

        botonEliminar.innerHTML =
            '<i class="bi bi-trash"></i> Quitar';

        botonEliminar.disabled = enviando;

        botonEliminar.addEventListener("click", function(){

            eliminarProducto(producto.id_producto);

        });

        acciones.appendChild(botonEliminar);


        // AGREGAR INFORMACION A LA TABLA

        fila.appendChild(nombre);

        fila.appendChild(cantidadCelda);

        fila.appendChild(acciones);

        tablaSeleccionados.appendChild(fila);

    });

    mostrarIndicadores();

    actualizarBotones();
}


// ELIMINAR PRODUCTO

function eliminarProducto(idProducto){

    if(enviando){
        return;
    }

    seleccionados = seleccionados.filter(producto => {

        return producto.id_producto !== idProducto;

    });

    mensajeSolicitud.textContent = "";

    campoCantidad.value = "";

    actualizarSelector();

    mostrarExistencias();

    mostrarProductosSeleccionados();
}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    document.getElementById("cantidadSeleccionados").textContent =

        seleccionados.length + " de 3 productos";


    const porcentaje = (seleccionados.length / 3) * 100;

    document.getElementById("progresoSolicitud").style.width =

        porcentaje + "%";


    let total = 0;

    seleccionados.forEach(producto => {

        total += producto.cantidad;

    });

    document.getElementById("totalUnidadesSolicitud").textContent =

        total;


    const mensajeLimite = document.getElementById("mensajeLimite");

    if(seleccionados.length === 3){

        mensajeLimite.textContent =
            "Has alcanzado el máximo de tres productos.";

    }else{

        mensajeLimite.textContent = "";

    }
}


// VALIDAR FORMULARIO

function validarFormulario(){

    if(seleccionados.length < 1 ||
       seleccionados.length > 3){

        throw new Error(
            "Debes agregar entre uno y tres productos."
        );
    }

    seleccionados.forEach(producto => {

        if(!validarCantidad(producto.cantidad)){

            throw new Error(
                "Verifica las cantidades solicitadas."
            );
        }

    });

    const observacion =
        document.getElementById("observacion").value.trim();

    if(observacion.length > 255){

        throw new Error(
            "La observación es demasiado larga."
        );
    }

    if(selectorProducto.value !== "" ||
       campoCantidad.value !== ""){

        throw new Error(
            "Agrega el producto seleccionado antes de enviar."
        );
    }
}


// GUARDAR SOLICITUD

async function guardarSolicitud(evento){

    evento.preventDefault();

    if(enviando){
        return;
    }

    try{

        mensajeSolicitud.textContent = "";

        validarFormulario();

        if(!confirm(
            "¿Deseas enviar esta solicitud al administrador?"
        )){
            return;
        }

        enviando = true;

        mostrarProductosSeleccionados();


        const datos = {

            observacion:
                document.getElementById("observacion").value.trim(),

            productos: seleccionados.map(producto => {

                return {

                    id_producto: producto.id_producto,

                    cantidad: producto.cantidad

                };

            })

        };


        const resultado = await solicitarApi("POST", datos);

        alert(resultado.mensaje);

        seleccionados = [];

        window.location.href = "Solicitudes.html";

    }catch(error){

        mensajeSolicitud.textContent = error.message;

        alert(error.message);

    }finally{

        enviando = false;

        actualizarSelector();

        mostrarExistencias();

        mostrarProductosSeleccionados();

    }
}


// EVENTOS

selectorProducto.addEventListener(
    "change",
    mostrarExistencias
);


btnAgregarProducto.addEventListener(
    "click",
    agregarProducto
);


formularioSolicitud.addEventListener(
    "submit",
    guardarSolicitud
);


// INICIAR FORMULARIO

mostrarProductosSeleccionados();

cargarProductos();