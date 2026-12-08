<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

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

        throw new Exception("Datos JSON incorrectos");

    }

    return $datos;

}


// VALIDAR USUARIO

function validarUsuario($datos){

    $campos = [

        "nombre",
        "apellido",
        "documento",
        "tipo_documento",
        "telefono",
        "correo",
        "direccion",
        "fecha_nacimiento",
        "contrasena",
        "confirmarContrasena"

    ];


    foreach($campos as $campo){

        if(!isset($datos[$campo]) ||
           !is_string($datos[$campo]) ||
           trim($datos[$campo]) === ""){

            http_response_code(400);

            throw new Exception(

                "El campo " . $campo . " es obligatorio"

            );

        }

    }


    // VALIDAR CORREO

    $datos["correo"] = trim($datos["correo"]);


    if(!filter_var($datos["correo"], FILTER_VALIDATE_EMAIL)){

        http_response_code(400);

        throw new Exception("Ingrese un correo válido");

    }


    // VALIDAR CONTRASEÑA

    if(strlen($datos["contrasena"]) < 8 ||
       strlen($datos["contrasena"]) > 72){

        http_response_code(400);

        throw new Exception(

            "La contraseña debe tener entre 8 y 72 bytes"

        );

    }


    if($datos["contrasena"] !== $datos["confirmarContrasena"]){

        http_response_code(400);

        throw new Exception("Las contraseñas no coinciden");

    }


    // VALIDAR LONGITUD DE LOS CAMPOS

    $limites = [

        "nombre" => 100,
        "apellido" => 100,
        "documento" => 30,
        "tipo_documento" => 50,
        "telefono" => 30,
        "correo" => 100,
        "direccion" => 150

    ];


    foreach($limites as $campo => $limite){

        $datos[$campo] = trim($datos[$campo]);


        if(mb_strlen($datos[$campo]) > $limite){

            http_response_code(400);

            throw new Exception(

                "Campo demasiado largo: " . $campo

            );

        }

    }


    // VALIDAR FECHA DE NACIMIENTO

    $fecha = DateTimeImmutable::createFromFormat(

        "!Y-m-d",

        $datos["fecha_nacimiento"]

    );


    if(!$fecha ||
       $fecha->format("Y-m-d") !== $datos["fecha_nacimiento"] ||
       $fecha > new DateTimeImmutable("today")){

        http_response_code(400);

        throw new Exception(

            "Fecha de nacimiento incorrecta"

        );

    }


    return $datos;

}


try{

    $metodo = $_SERVER["REQUEST_METHOD"];


    switch($metodo){


        // CONSULTAR CLIENTES

        case "GET":

            header("Cache-Control: no-store");

            if(!isset(
                $_SESSION["id_usuario"],
                $_SESSION["rol"]
            )){

                http_response_code(401);

                throw new Exception("Debes iniciar sesión");

            }


            if($_SESSION["rol"] !== "Administrador"){

                http_response_code(403);

                throw new Exception("No tienes permisos");

            }


            $usuario = new Usuario();


            $clientes = $usuario->obtenerClientes();


            http_response_code(200);


            echo json_encode([

                "success" => true,

                "rol" => $_SESSION["rol"],

                "clientes" => $clientes

            ]);


            break;



        // REGISTRAR CLIENTES

        case "POST":

            $datos = leerDatos();


            $datos = validarUsuario($datos);


            $usuario = new Usuario();


            $usuarioExistente = $usuario->buscarCorreo(

                $datos["correo"]

            );


            if($usuarioExistente){

                http_response_code(409);

                throw new Exception(

                    "El correo ya se encuentra registrado"

                );

            }


            $usuario->guardar($datos);


            http_response_code(201);


            echo json_encode([

                "success" => true,

                "mensaje" => "Cuenta registrada correctamente"

            ]);


            break;



        default:

            http_response_code(405);

            throw new Exception("Método no permitido");

    }


}catch(PDOException $error){

    error_log($error->getMessage());


    if($error->getCode() === "23000"){

        http_response_code(409);

        $mensaje =

            "Los datos entran en conflicto con un registro existente";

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