<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/Cliente.php";

function leerDatos(){

    $datos = json_decode(
        file_get_contents("php://input"),
        true
    );

    if(json_last_error() !== JSON_ERROR_NONE ||
       !is_array($datos)){

        throw new Exception("Datos incorrectos", 400);
    }

    return $datos;
}


function validarTexto($texto, $maximo, $obligatorio = true){

    if(!is_string($texto)){

        throw new Exception("Datos incorrectos", 400);
    }

    $texto = trim($texto);

    if(($obligatorio && $texto === "") ||

       strlen($texto) > $maximo){

        throw new Exception(
            "Complete correctamente los campos",
            400
        );
    }

    return $texto;
}


try{

    if(!isset($_SESSION["id_usuario"], $_SESSION["id_rol"])){

        throw new Exception("Debes iniciar sesión", 401);
    }

    if((int)$_SESSION["id_rol"] !== 4){

        throw new Exception("Acceso denegado", 403);
    }

    $idUsuario = $_SESSION["id_usuario"];

    $cliente = new Cliente();

    $perfil = $cliente->obtenerPerfil($idUsuario);

    if(!$perfil){

        throw new Exception("Cliente no encontrado", 404);
    }

    $metodo = $_SERVER["REQUEST_METHOD"];

    $filtro = $_GET["filtro"] ?? "perfil";

    switch($metodo){

        case "GET":

            switch($filtro){

                case "perfil":

                    $resultado = [
                        "success" => true,
                        "perfil" => $perfil
                    ];

                    break;


                case "historial":

                    $resultado = [
                        "success" => true,

                        "compras" => $cliente->obtenerCompras(
                            $perfil["id_cliente"]
                        )
                    ];

                    break;


                case "detalle":

                    $idVenta = filter_var(

                        $_GET["id_venta"] ?? null,

                        FILTER_VALIDATE_INT,

                        ["options" => ["min_range" => 1]]
                    );

                    if($idVenta === false){

                        throw new Exception(
                            "Identificador no válido",
                            400
                        );
                    }

                    $detalle = $cliente->obtenerDetalle(

                        $perfil["id_cliente"],

                        $idVenta
                    );

                    $resultado = [
                        "success" => true,

                        "venta" => $detalle["venta"],

                        "productos" => $detalle["productos"]
                    ];

                    break;


                case "resumen":

                    $resultado = [
                        "success" => true,

                        "perfil" => $perfil,

                        "compras" => $cliente->obtenerCompras(
                            $perfil["id_cliente"]
                        )
                    ];

                    break;


                default:

                    throw new Exception("Filtro no válido", 400);
            }

            break;


        case "PUT":

            $datos = leerDatos();

            if($filtro === "perfil"){

                $datos["nombre"] = validarTexto(
                    $datos["nombre"] ?? "",
                    100
                );

                $datos["apellido"] = validarTexto(
                    $datos["apellido"] ?? "",
                    100
                );

                $datos["correo"] = validarTexto(
                    $datos["correo"] ?? "",
                    100
                );

                $datos["telefono"] = validarTexto(
                    $datos["telefono"] ?? "",
                    30,
                    false
                );

                $datos["direccion"] = validarTexto(
                    $datos["direccion"] ?? "",
                    150,
                    false
                );

                if(!filter_var(
                    $datos["correo"],
                    FILTER_VALIDATE_EMAIL
                )){

                    throw new Exception("Correo no válido", 400);
                }

                $cliente->editarPerfil(
                    $idUsuario,
                    $datos
                );

                $_SESSION["nombre"] = $datos["nombre"];

                $_SESSION["correo"] = $datos["correo"];

                $resultado = [

                    "success" => true,

                    "mensaje" => "Perfil actualizado correctamente"
                ];

            }else if($filtro === "contrasena"){

                $actual = $datos["actual"] ?? "";

                $nueva = $datos["nueva"] ?? "";

                $confirmar = $datos["confirmar"] ?? "";

                if(!is_string($actual) ||
                   !is_string($nueva) ||
                   !is_string($confirmar)){

                    throw new Exception("Datos incorrectos", 400);
                }

                if($actual === "" ||
                   strlen($actual) > 1024 ||
                   strpos($actual, "\0") !== false){

                    throw new Exception(
                        "Ingresa la contraseña actual",
                        400
                    );
                }

                if(strlen($nueva) < 8 ||
                   strlen($nueva) > 72 ||
                   strpos($nueva, "\0") !== false){

                    throw new Exception(
                        "La contraseña debe tener entre 8 y 72 bytes",
                        400
                    );
                }

                if($nueva !== $confirmar){

                    throw new Exception(
                        "Las contraseñas no coinciden",
                        400
                    );
                }

                if($nueva === $actual){

                    throw new Exception(
                        "La nueva contraseña debe ser diferente",
                        400
                    );
                }

                if(!$cliente->cambiarContrasena(
                    $idUsuario,
                    $datos
                )){

                    throw new Exception(
                        "No se pudo cambiar la contraseña",
                        409
                    );
                }

                session_regenerate_id(true);

                $resultado = [

                    "success" => true,

                    "mensaje" => "Contraseña actualizada"
                ];

            }else{

                throw new Exception("Filtro no válido", 400);
            }

            break;


        default:

            throw new Exception("Método no permitido", 405);
    }

    echo json_encode($resultado);

}catch(PDOException $error){

    error_log($error->getMessage());

    $codigo = $error->getCode() === "23000" ? 409 : 500;

    http_response_code($codigo);

    echo json_encode([

        "success" => false,

        "mensaje" => $codigo === 409

            ? "El registro entra en conflicto con otro existente"

            : "Error en la base de datos"
    ]);

}catch(Throwable $error){

    $codigo = $error->getCode();

    if($codigo < 400 || $codigo > 599){

        $codigo = 500;

        error_log($error->getMessage());
    }

    http_response_code($codigo);

    echo json_encode([

        "success" => false,

        "mensaje" => $codigo === 500

            ? "Error interno del servidor"

            : $error->getMessage()
    ]);
}