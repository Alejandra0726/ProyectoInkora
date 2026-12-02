<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/Usuario.php";

function leerDatos(){

    $datos = json_decode(
        file_get_contents("php://input"),
        true
    );

    if(json_last_error() !== JSON_ERROR_NONE || !is_array($datos)){

        http_response_code(400);

        throw new Exception("Datos JSON incorrectos");
    }

    return $datos;
}


try {

    switch($_SERVER["REQUEST_METHOD"]){

        case "POST":

            $datos = leerDatos();

            $correo = $datos["correo"] ?? "";

            $contrasena = $datos["contrasena"] ?? "";

            if(!is_string($correo) ||
               !is_string($contrasena) ||
               !filter_var(trim($correo), FILTER_VALIDATE_EMAIL) ||
               $contrasena === ""){

                http_response_code(400);

                throw new Exception(
                    "Ingrese el correo y la contraseña correctamente"
                );
            }

            $correo = trim($correo);

            $usuario = new Usuario();

            $resultado = $usuario->buscarCorreo($correo);

            if(!$resultado ||
               !password_verify(
                   $contrasena,
                   $resultado["contrasena_hash"]
               )){

                http_response_code(401);

                throw new Exception(
                    "Correo o contraseña incorrectos"
                );
            }

            session_regenerate_id(true);

            $_SESSION["id_usuario"] = $resultado["id_usuario"];

            $_SESSION["nombre"] = $resultado["nombre"];

            $_SESSION["correo"] = $resultado["correo"];

            $_SESSION["id_rol"] = $resultado["id_rol"];

            $_SESSION["rol"] = $resultado["nombre_rol"];

            echo json_encode([
                "success" => true,
                "mensaje" => "Inicio de sesion correcto",
                "rol" => $resultado["nombre_rol"]
            ]);

            break;

        default:

            http_response_code(405);

            throw new Exception("Metodo no permitido");
    }

} catch(PDOException $error){

    error_log($error->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "Error interno del servidor"
    ]);

} catch(Exception $error){

    if(http_response_code() < 400){

        http_response_code(500);
    }

    echo json_encode([
        "success" => false,
        "mensaje" => $error->getMessage()
    ]);
}