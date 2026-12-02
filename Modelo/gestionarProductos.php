<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/Producto.php";

try {

    switch ($_SERVER["REQUEST_METHOD"]) {

        case "GET":

            $producto = new Producto();

            $productos = $producto->obtenerProductos();

            echo json_encode([
                "success" => true,
                "productos" => $productos
            ]);

            break;

        default:

            http_response_code(405);

            echo json_encode([
                "success" => false,
                "mensaje" => "Metodo no permitido"
            ]);

            break;
    }

} catch (Exception $error) {

    error_log($error->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "Error al consultar los productos"
    ]);
}