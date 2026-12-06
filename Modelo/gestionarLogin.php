<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "Usuario.php";

try{

    if($_SERVER["REQUEST_METHOD"] !== "POST"){

        http_response_code(405);

        throw new Exception(
            "Método no permitido"
        );
    }

    $datos = json_decode(
        file_get_contents("php://input"),
        true
    );

    if(json_last_error() !== JSON_ERROR_NONE ||
       !is_array($datos)){

        http_response_code(400);

        throw new Exception(
            "Error al recibir los datos"
        );
    }

    $correo = $datos["correo"] ?? "";
    $contrasena = $datos["contrasena"] ?? "";

    $idRol = filter_var(
        $datos["id_rol"] ?? null,
        FILTER_VALIDATE_INT
    );

    if(!is_string($correo) ||
       !is_string($contrasena)){

        http_response_code(400);

        throw new Exception(
            "Datos de acceso inválidos"
        );
    }

    $correo = trim($correo);

    if(!filter_var($correo, FILTER_VALIDATE_EMAIL) ||
       $contrasena === "" ||
       !in_array($idRol, [1, 2, 3, 4], true)){

        http_response_code(400);

        throw new Exception(
            "Completa correctamente los campos"
        );
    }

    $usuario = new Usuario();

    $resultado = $usuario->buscarCorreo($correo);

    // Verificar contraseña antigua o nueva

    if(!$resultado ||
       !$usuario->verificarContrasena(
           $contrasena,
           $resultado["contrasena_hash"]
       )){

        http_response_code(401);

        throw new Exception(
            "Correo o contraseña incorrectos"
        );
    }

    // Verificar el rol seleccionado

    if((int)$resultado["id_rol"] !== $idRol){

        http_response_code(403);

        throw new Exception(
            "El rol seleccionado no corresponde a tu cuenta"
        );
    }

    // Actualizar el hash antiguo al formato PHP

    if(strlen($contrasena) <= 72 &&
       strpos($contrasena, "\0") === false &&
       password_needs_rehash(
           $resultado["contrasena_hash"],
           PASSWORD_DEFAULT
       )){

        $usuario->actualizarContrasena(
            $resultado["id_usuario"],
            $contrasena,
            $resultado["contrasena_hash"]
        );
    }

    // Crear la sesión

    session_regenerate_id(true);

    $_SESSION["id_usuario"] =
        $resultado["id_usuario"];

    $_SESSION["nombre"] =
        $resultado["nombre"];

    $_SESSION["correo"] =
        $resultado["correo"];

    $_SESSION["id_rol"] =
        $resultado["id_rol"];

    $_SESSION["rol"] =
        $resultado["nombre_rol"];

    echo json_encode([

        "success" => true,

        "mensaje" => "Inicio de sesión correcto",

        "rol" => $resultado["nombre_rol"]

    ]);

}catch(PDOException $error){

    error_log($error->getMessage());

    http_response_code(500);

    echo json_encode([

        "success" => false,

        "mensaje" => "Error en la base de datos"

    ]);

}catch(Exception $error){

    echo json_encode([

        "success" => false,

        "mensaje" => $error->getMessage()

    ]);

}