<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/Compra.php";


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


// VALIDAR ID

function validarId($id){

    $id = filter_var(

        $id,

        FILTER_VALIDATE_INT,

        ["options" => ["min_range" => 1]]

    );

    if($id === false){

        http_response_code(400);

        throw new Exception("Identificador no valido");

    }

    return $id;

}


try{

    // VALIDAR SESION

    if(!isset(

        $_SESSION["id_usuario"],

        $_SESSION["id_rol"]

    )){

        http_response_code(401);

        throw new Exception("Debes iniciar sesion");

    }


    $idUsuario = $_SESSION["id_usuario"];

    $rol = (int)$_SESSION["id_rol"];


    // VALIDAR PERMISOS

    if($rol !== 3 && $rol !== 4){

        http_response_code(403);

        throw new Exception("No tienes permisos");

    }


    $metodo = $_SERVER["REQUEST_METHOD"];

    $compra = new Compra();


    switch($metodo){


        // CONSULTAR METODOS DE PAGO

        case "GET":

            $resultado = [

                "success" => true,

                "metodos" => $compra->obtenerMetodosPago()

            ];

            http_response_code(200);

            break;



        // CONFIRMAR COMPRA

        case "POST":

            $datos = leerDatos();


            $idCarrito = validarId(

                $datos["id_carrito"] ?? null

            );


            $idMetodo = validarId(

                $datos["id_metodo"] ?? null

            );


            $venta = $compra->confirmarCompra(

                $idUsuario,

                $rol,

                $idCarrito,

                $idMetodo

            );


            $resultado = [

                "success" => true,

                "mensaje" => "Venta registrada correctamente",

                "id_venta" => $venta["id_venta"],

                "numero_factura" => $venta["numero_factura"],

                "total" => $venta["total"]

            ];


            http_response_code(201);

            break;



        default:

            http_response_code(405);

            throw new Exception("Metodo no permitido");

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