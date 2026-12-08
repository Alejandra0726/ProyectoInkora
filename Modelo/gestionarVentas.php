<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/Venta.php";


// VALIDAR IDENTIFICADOR

function validarId($id){

    $id = filter_var(

        $id,

        FILTER_VALIDATE_INT,

        ["options" => ["min_range" => 1]]

    );

    if($id === false){

        http_response_code(400);

        throw new Exception("Identificador no válido");

    }

    return $id;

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


    $metodo = $_SERVER["REQUEST_METHOD"];

    $filtro = $_GET["filtro"] ?? "todos";

    $venta = new Venta();


    switch($metodo){

        case "GET":

            switch($filtro){


                // CONSULTAR TODAS LAS VENTAS

                case "todos":

                    $resultado = [

                        "success" => true,

                        "ventas" => $venta->obtenerVentas()

                    ];

                    break;



                // CONSULTAR DETALLE DE UNA VENTA

                case "detalle":

                    $idVenta = validarId(

                        $_GET["id_venta"] ?? null

                    );

                    $registro = $venta->obtenerVenta($idVenta);


                    if(!$registro){

                        http_response_code(404);

                        throw new Exception(
                            "Venta no encontrada"
                        );

                    }


                    $resultado = [

                        "success" => true,

                        "venta" => $registro,

                        "detalles" =>
                            $venta->obtenerDetalle($idVenta),

                        "facturas" =>
                            $venta->obtenerFacturas($idVenta)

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

    http_response_code(500);

    echo json_encode([

        "success" => false,

        "mensaje" => "Error en la base de datos"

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