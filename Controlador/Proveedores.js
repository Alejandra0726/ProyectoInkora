const listaProveedores =
    document.getElementById("listaProveedores");

const formularioProveedor =
    document.getElementById("FormProveedor");

const seccionFormulario =
    document.getElementById("seccionFormulario");

const buscarProveedor =
    document.getElementById("buscarProveedor");

const camposContrasena =
    document.getElementById("camposContrasena");

const mensajeProveedores =
    document.getElementById("mensajeProveedores");

const btnActualizar =
    document.getElementById("btnActualizar");

const btnGuardar =
    document.getElementById("btnGuardar");

let proveedores = [];

let proveedorEditar = null;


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

    const respuesta = await fetch(

        "../../Modelo/gestionarProveedores.php",

        opciones

    );


    if(respuesta.status === 401){

        window.location.href = "../Account/Login.html";

        throw new Error("Debes iniciar sesión");

    }


    if(respuesta.status === 403){

        window.location.href =
            "../Account/AccesoDenegado.html";

        throw new Error("Acceso denegado");

    }


    const resultado = await respuesta.json();


    if(!respuesta.ok || !resultado.success){

        throw new Error(
            resultado.mensaje || "Error en la solicitud"
        );

    }

    return resultado;

}


// CARGAR PROVEEDORES

async function cargarProveedores(){

    try{

        btnActualizar.disabled = true;

        mensajeProveedores.textContent = "";

        const resultado = await solicitarApi("GET");

        proveedores = resultado.proveedores;

        filtrarProveedores();

        mostrarIndicadores();

    }catch(error){

        mensajeProveedores.textContent = error.message;

    }

    btnActualizar.disabled = false;

}


// MOSTRAR PROVEEDORES

function mostrarProveedores(proveedoresFiltrados){

    listaProveedores.replaceChildren();

    document.getElementById("cantidadResultados").textContent =

        "Mostrando " + proveedoresFiltrados.length +

        " de " + proveedores.length + " proveedores";


    if(proveedoresFiltrados.length === 0){

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 6;

        celda.textContent = "No se encontraron proveedores";

        fila.appendChild(celda);

        listaProveedores.appendChild(fila);

        return;

    }


    proveedoresFiltrados.forEach(proveedor => {

        const fila = document.createElement("tr");


        // EMPRESA

        const empresa = document.createElement("td");

        const nombre = document.createElement("strong");

        nombre.textContent = proveedor.nombre;

        const id = document.createElement("small");

        id.textContent = "ID: " + proveedor.id_proveedor;

        empresa.appendChild(nombre);

        empresa.appendChild(id);


        // NIT

        const nit = document.createElement("td");

        nit.textContent = proveedor.nit;


        // CONTACTO

        const contacto = document.createElement("td");

        const correo = document.createElement("span");

        correo.textContent = proveedor.correo ?? "";

        const telefono = document.createElement("small");

        telefono.textContent = proveedor.telefono ?? "";

        contacto.appendChild(correo);

        contacto.appendChild(telefono);


        // DIRECCION

        const direccion = document.createElement("td");

        direccion.textContent = proveedor.direccion ?? "";


        // CANTIDAD DE PRODUCTOS

        const cantidad = document.createElement("td");

        const estado = document.createElement("span");

        estado.textContent = proveedor.cantidad_productos;


        if(Number(proveedor.cantidad_productos) > 0){

            estado.className = "estado verde";

        }else{

            estado.className = "estado amarillo";

        }

        cantidad.appendChild(estado);


        // ACCIONES

        const accionesCelda = document.createElement("td");

        const acciones = document.createElement("div");

        acciones.className = "inventario-acciones";


        // BOTON EDITAR

        const botonEditar = document.createElement("button");

        botonEditar.type = "button";

        botonEditar.className = "panel-btn";

        botonEditar.innerHTML = '<i class="bi bi-pencil"></i>';

        botonEditar.title = "Editar proveedor";


        botonEditar.addEventListener("click", function(){

            abrirEdicion(proveedor);

        });


        // BOTON ELIMINAR

        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.className = "panel-btn danger";

        botonEliminar.innerHTML = '<i class="bi bi-trash"></i>';

        botonEliminar.title = "Eliminar proveedor";


        botonEliminar.addEventListener("click", async function(){

            botonEliminar.disabled = true;

            await eliminarProveedor(proveedor.id_proveedor);

            botonEliminar.disabled = false;

        });


        acciones.appendChild(botonEditar);

        acciones.appendChild(botonEliminar);

        accionesCelda.appendChild(acciones);


        // AGREGAR COLUMNAS

        fila.appendChild(empresa);

        fila.appendChild(nit);

        fila.appendChild(contacto);

        fila.appendChild(direccion);

        fila.appendChild(cantidad);

        fila.appendChild(accionesCelda);

        listaProveedores.appendChild(fila);

    });

}


// MOSTRAR INDICADORES

function mostrarIndicadores(){

    let cantidadProductos = 0;

    let sinProductos = 0;


    proveedores.forEach(proveedor => {

        cantidadProductos += Number(
            proveedor.cantidad_productos
        );


        if(Number(proveedor.cantidad_productos) === 0){

            sinProductos++;

        }

    });


    document.getElementById("totalProveedores").textContent =

        proveedores.length;


    document.getElementById("totalProductos").textContent =

        cantidadProductos;


    document.getElementById("sinProductos").textContent =

        sinProductos;

}


// FILTRAR PROVEEDORES

function filtrarProveedores(){

    const busqueda =

        buscarProveedor.value.toLowerCase().trim();


    const filtrados = proveedores.filter(proveedor => {

        const correo = proveedor.correo ?? "";

        return proveedor.nombre.toLowerCase().includes(busqueda) ||

               String(proveedor.nit ?? "").includes(busqueda) ||

               correo.toLowerCase().includes(busqueda);

    });


    mostrarProveedores(filtrados);

}


// NUEVO PROVEEDOR

function nuevoProveedor(){

    formularioProveedor.reset();

    proveedorEditar = null;

    document.getElementById("id_proveedor").value = "";

    document.getElementById("tituloFormulario").textContent =

        "Nuevo proveedor";


    btnGuardar.textContent = "Guardar proveedor";


    camposContrasena.hidden = false;

    document.getElementById("contrasena").disabled = false;

    document.getElementById("confirmarContrasena").disabled = false;

    document.getElementById("contrasena").required = true;

    document.getElementById("confirmarContrasena").required = true;


    seccionFormulario.hidden = false;

    document.getElementById("nombre").focus();


    seccionFormulario.scrollIntoView({

        behavior: "smooth"

    });

}


// ABRIR EDICION

function abrirEdicion(proveedor){

    formularioProveedor.reset();

    proveedorEditar = proveedor;


    document.getElementById("tituloFormulario").textContent =

        "Editar proveedor";


    btnGuardar.textContent = "Guardar cambios";


    document.getElementById("id_proveedor").value =

        proveedor.id_proveedor;


    document.getElementById("nombre").value =

        proveedor.nombre;


    document.getElementById("nit").value =

        proveedor.nit;


    document.getElementById("telefono").value =

        proveedor.telefono ?? "";


    document.getElementById("correo").value =

        proveedor.correo ?? "";


    document.getElementById("direccion").value =

        proveedor.direccion ?? "";


    camposContrasena.hidden = true;

    document.getElementById("contrasena").required = false;

    document.getElementById("confirmarContrasena").required = false;

    document.getElementById("contrasena").disabled = true;

    document.getElementById("confirmarContrasena").disabled = true;


    seccionFormulario.hidden = false;


    seccionFormulario.scrollIntoView({

        behavior: "smooth"

    });

}


// VALIDAR FORMULARIO

function validarFormulario(datos){

    if(datos.nombre === "" ||
       datos.nombre.length > 100){

        throw new Error("Ingrese un nombre válido");

    }


    if(!/^\d+(-\d)?$/.test(datos.nit) ||
       datos.nit.length > 30){

        throw new Error("Ingrese un NIT válido");

    }


    if(!/^\d{7,15}$/.test(datos.telefono)){

        throw new Error("Ingrese un teléfono válido");

    }


    if(datos.correo === "" ||
       datos.correo.length > 100 ||
       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)){

        throw new Error("Ingrese un correo válido");

    }


    if(datos.direccion === "" ||
       datos.direccion.length > 150){

        throw new Error("Ingrese una dirección válida");

    }


    if(!proveedorEditar){

        if(datos.contrasena.length < 8 ||
           new TextEncoder().encode(datos.contrasena).length > 72){

            throw new Error(
                "Ingrese una contraseña válida de mínimo 8 caracteres"
            );

        }


        if(datos.contrasena !== datos.confirmarContrasena){

            throw new Error(
                "Las contraseñas no coinciden"
            );

        }

    }

}


// GUARDAR PROVEEDOR

async function guardarProveedor(evento){

    evento.preventDefault();

    btnGuardar.disabled = true;


    try{

        const datos = {

            nombre:
                document.getElementById("nombre").value.trim(),

            nit:
                document.getElementById("nit").value.trim(),

            telefono:
                document.getElementById("telefono").value.trim(),

            correo:
                document.getElementById("correo").value.trim(),

            direccion:
                document.getElementById("direccion").value.trim()

        };


        if(!proveedorEditar){

            datos.contrasena =

                document.getElementById("contrasena").value;


            datos.confirmarContrasena =

                document.getElementById("confirmarContrasena").value;

        }


        validarFormulario(datos);


        let resultado;


        if(proveedorEditar){

            datos.id_proveedor =
                proveedorEditar.id_proveedor;

            resultado = await solicitarApi("PUT", datos);

        }else{

            resultado = await solicitarApi("POST", datos);

        }


        alert(resultado.mensaje);

        cancelarFormulario();

        await cargarProveedores();


    }catch(error){

        alert(error.message);

    }

    btnGuardar.disabled = false;

}


// CANCELAR FORMULARIO

function cancelarFormulario(){

    formularioProveedor.reset();

    proveedorEditar = null;

    seccionFormulario.hidden = true;

}


// ELIMINAR PROVEEDOR

async function eliminarProveedor(idProveedor){

    if(!confirm("¿Deseas eliminar el proveedor y su cuenta de acceso?")){

        return;

    }


    try{

        const datos = {

            id_proveedor: idProveedor

        };

        const resultado = await solicitarApi(

            "DELETE",

            datos

        );

        alert(resultado.mensaje);

        cancelarFormulario();

        await cargarProveedores();

    }catch(error){

        alert(error.message);

    }

}


// EVENTOS

document.getElementById("btnNuevo").addEventListener(

    "click",

    nuevoProveedor

);


document.getElementById("btnCancelar").addEventListener(

    "click",

    cancelarFormulario

);


formularioProveedor.addEventListener(

    "submit",

    guardarProveedor

);


buscarProveedor.addEventListener(

    "input",

    filtrarProveedores

);


btnActualizar.addEventListener(

    "click",

    cargarProveedores

);


cargarProveedores();