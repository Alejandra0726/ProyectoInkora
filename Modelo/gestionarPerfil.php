<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/Perfil.php";
require_once __DIR__ . "/Usuario.php";


// LEER DATOS

function leerDatos(){

    $datos = json_decode(

        file_get_contents("php://input"),

        true

    );

    if(json_last_error() !== JSON_ERROR_NONE ||
       !is_array($datos)){

        http_response_code(400);

        throw new Exception("Error al recibir los datos");

    }

    return $datos;

}


// VALIDAR PERFIL

function validarPerfil($datos){

    $nombre = $datos["nombre"] ?? null;

    $correo = $datos["correo"] ?? null;


    if(!is_string($nombre) ||
       trim($nombre) === "" ||
       strlen($nombre) > 100){

        http_response_code(400);

        throw new Exception("Ingrese un nombre válido");

    }


    if(!is_string($correo) ||
       strlen($correo) > 100 ||
       !filter_var(trim($correo), FILTER_VALIDATE_EMAIL)){

        http_response_code(400);

        throw new Exception("Ingrese un correo válido");

    }


    return [

        "nombre" => trim($nombre),

        "correo" => trim($correo)

    ];

}


// VALIDAR CONTRASEÑAS

function validarContrasenas($datos){

    $actual = $datos["contrasenaActual"] ?? null;

    $nueva = $datos["nuevaContrasena"] ?? null;

    $confirmar = $datos["confirmarContrasena"] ?? null;


    if(!is_string($actual) ||
       $actual === "" ||
       strlen($actual) > 1024 ||
       strpos($actual, "\0") !== false){

        http_response_code(400);

        throw new Exception(
            "Ingrese la contraseña actual"
        );

    }


    if(!is_string($nueva) ||
       strlen($nueva) < 8 ||
       strlen($nueva) > 72 ||
       strpos($nueva, "\0") !== false){

        http_response_code(400);

        throw new Exception(
            "La nueva contraseña debe tener mínimo 8 caracteres"
        );

    }


    if($nueva !== $confirmar){

        http_response_code(400);

        throw new Exception(
            "Las contraseñas no coinciden"
        );

    }


    if($actual === $nueva){

        http_response_code(400);

        throw new Exception(
            "La nueva contraseña debe ser diferente a la actual"
        );

    }


    return [

        "contrasenaActual" => $actual,

        "nuevaContrasena" => $nueva

    ];

}


try{

    // VALIDAR SESION

    if(!isset($_SESSION["id_usuario"], $_SESSION["rol"])){

        http_response_code(401);

        throw new Exception("Debes iniciar sesión");

    }


    // VALIDAR PERMISOS

    if($_SESSION["rol"] !== "Administrador"){

        http_response_code(403);

        throw new Exception("No tienes permisos");

    }


    $idUsuario = $_SESSION["id_usuario"];

    $metodo = $_SERVER["REQUEST_METHOD"];

    $filtro = $_GET["filtro"] ?? "perfil";

    $perfil = new Perfil();


    // VERIFICAR QUE LA CUENTA SIGA EXISTIENDO

    $registro = $perfil->obtenerPerfil($idUsuario);

    if(!$registro){

        $_SESSION = [];

        session_destroy();

        http_response_code(401);

        throw new Exception("La cuenta no está disponible");

    }


    switch($metodo){


        // CONSULTAR PERFIL

        case "GET":

            $resultado = [

                "success" => true,

                "perfil" => $registro

            ];

            http_response_code(200);

            break;



        // ACTUALIZAR INFORMACION

        case "PUT":

            $datos = leerDatos();


            switch($filtro){


                // EDITAR PERFIL

                case "perfil":

                    $datos = validarPerfil($datos);

                    $datos["id_usuario"] = $idUsuario;


                    if($perfil->verificarCorreo(

                        $datos["correo"],

                        $idUsuario

                    )){

                        http_response_code(409);

                        throw new Exception(
                            "El correo pertenece a otra cuenta"
                        );

                    }


                    if(!$perfil->editar($datos)){

                        http_response_code(500);

                        throw new Exception(
                            "No se pudo actualizar el perfil"
                        );

                    }


                    // ACTUALIZAR DATOS DE LA SESION

                    $_SESSION["nombre"] = $datos["nombre"];

                    $_SESSION["correo"] = $datos["correo"];


                    $resultado = [

                        "success" => true,

                        "mensaje" =>
                            "Perfil actualizado correctamente"

                    ];

                    break;



                // CAMBIAR CONTRASEÑA

                case "contrasena":

                    $datos = validarContrasenas($datos);


                    $hashActual = $perfil->obtenerContrasena(

                        $idUsuario

                    );


                    $usuario = new Usuario();


                    if(!$hashActual ||

                       !$usuario->verificarContrasena(

                           $datos["contrasenaActual"],

                           $hashActual

                       )){

                        http_response_code(400);

                        throw new Exception(
                            "La contraseña actual es incorrecta"
                        );

                    }


                    if(!$perfil->cambiarContrasena(

                        $idUsuario,

                        $datos["nuevaContrasena"],

                        $hashActual

                    )){

                        http_response_code(409);

                        throw new Exception(
                            "No se pudo actualizar la contraseña"
                        );

                    }


                    session_regenerate_id(true);


                    $resultado = [

                        "success" => true,

                        "mensaje" =>
                            "Contraseña actualizada correctamente"

                    ];

                    break;



                default:

                    http_response_code(400);

                    throw new Exception("Filtro no válido");

            }


            http_response_code(200);

            break;



        default:

            http_response_code(405);

            throw new Exception("Método no permitido");

    }


    echo json_encode($resultado);


}catch(PDOException $error){

    error_log($error->getMessage());


    if($error->getCode() === "23000"){

        http_response_code(409);

        $mensaje = "El correo ya se encuentra registrado";

    }else{

        http_response_code(500);

        $mensaje = "Error en la base de datos";

    }


    echo json_encode([

        "success" => false,

        "mensaje" => $mensaje

    ]);


}catch(Exception $error){

    if(http_response_code() < 400){

        http_response_code(500);

    }


    echo json_encode([

        "success" => false,

        "mensaje" => $error->getMessage()

    ]);

}