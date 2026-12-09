async function cerrarSesion(){

    try{

        const respuesta = await fetch(
            "../../Modelo/gestionarCerrarSesion.php",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Requested-With": "XMLHttpRequest"
                }
            }
        );

        const resultado = await respuesta.json();

        if(!respuesta.ok || !resultado.success){

            throw new Error(resultado.mensaje);
        }

        sessionStorage.clear();

        window.location.replace("../Account/Login.html");

    }catch(error){

        alert(error.message);
    }
}

document.addEventListener("click", function(evento){

    const boton = evento.target.closest(".cerrar-sesion");

    if(boton){

        evento.preventDefault();

        cerrarSesion();
    }
});