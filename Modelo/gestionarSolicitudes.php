<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/Solicitud.php";
require_once __DIR__ . "/Producto.php";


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


function validarId($id){

    $idValido = filter_var(

        $id,

        FILTER_VALIDATE_INT,

        ["options" => ["min_range" => 1]]

    );

    if($idValido === false){

        http_response_code(400);

        throw new Exception("Identificador no válido");

    }

    return $idValido;

}


function validarSolicitud($datos){

    $cantidad = $datos["cantidad"] ?? null;

    $observacion = $datos["observacion"] ?? "";


    $cantidad = filter_var(

        $cantidad,

        FILTER_VALIDATE_INT,

        ["options" => [
            "min_range" => 1,
            "max_range" => 2147483647
        ]]

    );


    if($cantidad === false){

        http_response_code(400);

        throw new Exception(
            "Ingrese una cantidad entera mayor que cero"
        );

    }


    if(!is_string($observacion) ||
       strlen($observacion) > 255){

        http_response_code(400);

        throw new Exception(
            "La observación no es válida"
        );

    }


    return [

        "id_producto" =>
            validarId($datos["id_producto"] ?? null),

        "cantidad" => $cantidad,

        "observacion" => trim($observacion)

    ];

}


try{

    if(!isset($_SESSION["id_usuario"], $_SESSION["rol"])){

        http_response_code(401);

        throw new Exception("Debes iniciar sesión");

    }


    $rol = $_SESSION["rol"];

    $metodo = $_SERVER["REQUEST_METHOD"];


    if($rol !== "Administrador" && $rol !== "Proveedor"){

        http_response_code(403);

        throw new Exception("No tienes permisos");

    }


    $solicitud = new Solicitud();

    $producto = new Producto();

    $idProveedor = null;


    // IDENTIFICAR PROVEEDOR

    if($rol === "Proveedor"){

        $proveedor = $producto->obtenerProveedor(

            $_SESSION["id_usuario"]

        );

        if(!$proveedor){

            http_response_code(403);

            throw new Exception(
                "La cuenta no tiene un proveedor asociado"
            );

        }

        $idProveedor = $proveedor["id_proveedor"];

    }


    switch($metodo){


        case "GET":

            $resultado = [

                "success" => true,

                "rol" => $rol,

                "solicitudes" =>
                    $solicitud->obtenerSolicitudes(
                        $idProveedor
                    )

            ];

            http_response_code(200);

            break;



        case "POST":

            if($rol !== "Proveedor"){

                http_response_code(403);

                throw new Exception(
                    "Solo los proveedores pueden enviar solicitudes"
                );

            }


            $datos = validarSolicitud(leerDatos());

            $datos["id_proveedor"] = $idProveedor;


            if(!$solicitud->guardar($datos)){

                http_response_code(409);

                throw new Exception(
                    "El producto no pertenece a tu catálogo, no necesita reposición o ya tiene una solicitud pendiente"
                );

            }


            $resultado = [

                "success" => true,

                "mensaje" =>
                    "Solicitud enviada correctamente"

            ];

            http_response_code(201);

            break;



        case "PUT":

            if($rol !== "Administrador"){

                http_response_code(403);

                throw new Exception(
                    "Solo el administrador puede responder solicitudes"
                );

            }


            $datos = leerDatos();


            $idSolicitud = validarId(

                $datos["id_solicitud"] ?? null

            );


            $estado = $datos["estado"] ?? null;


            if($estado !== "aprobado" &&
               $estado !== "rechazado"){

                http_response_code(400);

                throw new Exception("Estado no válido");

            }


            $datos = [

                "id_solicitud" => $idSolicitud,

                "estado" => $estado,

                "id_admin" => $_SESSION["id_usuario"]

            ];


            if(!$solicitud->actualizarEstado($datos)){

                http_response_code(409);

                throw new Exception(
                    "La solicitud no existe o ya fue respondida"
                );

            }


            $resultado = [

                "success" => true,

                "mensaje" =>
                    "Estado actualizado correctamente"

            ];

            http_response_code(200);

            break;



        default:

            http_response_code(405);

            throw new Exception(
                "Método HTTP no permitido"
            );

    }


    echo json_encode($resultado);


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