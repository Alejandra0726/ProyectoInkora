<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/Carrito.php";

function leerDatos(){

    $datos = json_decode(
        file_get_contents("php://input"),
        true
    );

    if(json_last_error() !== JSON_ERROR_NONE ||
       !is_array($datos)){

        throw new Exception("Error al recibir los datos", 400);
    }

    return $datos;
}

function validarId($id){

    $id = filter_var(
        $id,
        FILTER_VALIDATE_INT,
        ["options" => [
            "min_range" => 1,
            "max_range" => 2147483647
        ]]
    );

    if($id === false){
        throw new Exception("Identificador o cantidad no válida", 400);
    }

    return $id;
}

try{

    if(!isset($_SESSION["id_usuario"], $_SESSION["id_rol"])){
        throw new Exception("Debes iniciar sesión", 401);
    }

    $idUsuario = $_SESSION["id_usuario"];
    $rol = (int)$_SESSION["id_rol"];

    if($rol !== 3 && $rol !== 4){
        throw new Exception("No tienes permisos", 403);
    }

    $metodo = $_SERVER["REQUEST_METHOD"];
    $filtro = $_GET["filtro"] ?? "todos";

    $carrito = new Carrito();

    switch($metodo){

        case "GET":

            if($filtro === "clientes"){

                if($rol !== 3){
                    throw new Exception("No tienes permisos", 403);
                }

                $resultado = [
                    "success" => true,
                    "clientes" => $carrito->obtenerClientes()
                ];

            }else{

                $resultado = [
                    "success" => true,

                    "carrito" => $carrito->obtenerCarrito(
                        $idUsuario,
                        $rol
                    ),

                    "productos" => $carrito->obtenerProductos(
                        $idUsuario,
                        $rol
                    )
                ];
            }

            break;

        case "POST":

            $datos = leerDatos();

            $idProducto = validarId(
                $datos["id_producto"] ?? null
            );

            $cantidad = validarId(
                $datos["cantidad"] ?? null
            );

            $carrito->gestionarProducto(
                $idUsuario,
                $rol,
                $idProducto,
                $cantidad,
                "POST"
            );

            $resultado = [
                "success" => true,
                "mensaje" => "Producto agregado al carrito"
            ];

            http_response_code(201);

            break;

        case "PUT":

            $datos = leerDatos();

            if($filtro === "cliente"){

                if($rol !== 3){
                    throw new Exception("No tienes permisos", 403);
                }

                $idCliente = validarId(
                    $datos["id_cliente"] ?? null
                );

                $carrito->asignarCliente(
                    $idUsuario,
                    $idCliente
                );

                $resultado = [
                    "success" => true,
                    "mensaje" => "Cliente asignado"
                ];

            }else{

                $idProducto = validarId(
                    $datos["id_producto"] ?? null
                );

                $cantidad = validarId(
                    $datos["cantidad"] ?? null
                );

                $carrito->gestionarProducto(
                    $idUsuario,
                    $rol,
                    $idProducto,
                    $cantidad,
                    "PUT"
                );

                $resultado = [
                    "success" => true,
                    "mensaje" => "Cantidad actualizada"
                ];
            }

            break;

        case "DELETE":

            $datos = leerDatos();

            $idProducto = validarId(
                $datos["id_producto"] ?? null
            );

            $carrito->gestionarProducto(
                $idUsuario,
                $rol,
                $idProducto,
                0,
                "DELETE"
            );

            $resultado = [
                "success" => true,
                "mensaje" => "Producto eliminado"
            ];

            break;

        default:

            throw new Exception("Método no permitido", 405);
    }

    echo json_encode($resultado);

}catch(PDOException $error){

    error_log($error->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "Error en la base de datos"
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