const formularioSolicitud =
    document.getElementById("FormSolicitud");

const selectorProducto =
    document.getElementById("id_producto");

const btnEnviar =
    document.getElementById("btnEnviar");

const mensajeSolicitud =
    document.getElementById("mensajeSolicitud");

let productos = [];


// SOLICITAR API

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


    let url = "../../Modelo/gestionarSolicitudes.php";


    if(metodo === "GET"){

        url =
            "../../Modelo/gestionarProductos.php?filtro=misProductos";

    }


    const respuesta = await fetch(url, opciones);

    const resultado = await respuesta.json();


    if(respuesta.status === 401){

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");

    }


    if(respuesta.status === 403){

        window.location.href =
            "../Account/AccesoDenegado.html";

        throw new Error("Acceso denegado");

    }


    if(!respuesta.ok || !resultado.success){

        throw new Error(resultado.mensaje);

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


        productos.forEach(producto => {

            const opcion = document.createElement("option");

            opcion.value = producto.id_producto;

            opcion.textContent = producto.nombre;

            selectorProducto.appendChild(opcion);

        });


        if(productos.length === 0){

            mensajeSolicitud.textContent =
                "No tienes productos que necesiten reposición.";

            btnEnviar.disabled = true;

            return;

        }


        // RECUPERAR PRODUCTO DESDE STOCK BAJO

        const datos = sessionStorage.getItem(
            "productoReposicion"
        );

        sessionStorage.removeItem("productoReposicion");


        if(datos){

            const productoSeleccionado = JSON.parse(datos);

            selectorProducto.value =
                productoSeleccionado.id_producto;

        }


        mostrarExistencias();

    }catch(error){

        mensajeSolicitud.textContent = error.message;

    }

}


// MOSTRAR EXISTENCIAS

function mostrarExistencias(){

    const idProducto = selectorProducto.value;

    const producto = productos.find(producto => {

        return Number(producto.id_producto) ===
               Number(idProducto);

    });


    if(!producto){

        document.getElementById("stockActual").value = "";

        document.getElementById("stockMinimo").value = "";

        btnEnviar.disabled = true;

        return;

    }


    document.getElementById("stockActual").value =
        producto.stock;


    document.getElementById("stockMinimo").value =
        producto.stock_minimo;


    btnEnviar.disabled = false;

}


// VALIDAR FORMULARIO

function validarFormulario(datos){

    if(datos.id_producto === ""){

        throw new Error("Selecciona un producto");

    }


    if(datos.cantidad === "" ||
       !Number.isInteger(Number(datos.cantidad)) ||
       Number(datos.cantidad) <= 0 ||
       Number(datos.cantidad) > 2147483647){

        throw new Error(
            "Ingrese una cantidad entera mayor que cero"
        );

    }


    if(datos.observacion.length > 255){

        throw new Error(
            "La observación es demasiado larga"
        );

    }

}


// REGISTRAR SOLICITUD

async function guardarSolicitud(evento){

    evento.preventDefault();

    btnEnviar.disabled = true;


    try{

        const datos = {

            id_producto: selectorProducto.value,

            cantidad:
                document.getElementById("cantidad").value,

            observacion:
                document.getElementById("observacion").value.trim()

        };


        validarFormulario(datos);


        const resultado = await solicitarApi(

            "POST",

            datos

        );


        alert(resultado.mensaje);


        window.location.href = "Solicitudes.html";


    }catch(error){

        alert(error.message);

        btnEnviar.disabled = false;

    }

}


// EVENTOS

selectorProducto.addEventListener(

    "change",

    mostrarExistencias

);


formularioSolicitud.addEventListener(

    "submit",

    guardarSolicitud

);


cargarProductos();