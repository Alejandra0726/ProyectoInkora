<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/Solicitud.php";
require_once __DIR__ . "/Producto.php";


// LEER DATOS

function leerDatos(){

    $datos = json_decode(

        file_get_contents("php://input"),

        true

    );

    if(json_last_error() !== JSON_ERROR_NONE ||
       !is_array($datos)){

        throw new Exception(
            "Error al recibir los datos",
            400
        );

    }

    return $datos;

}


// VALIDAR IDENTIFICADORES Y CANTIDADES

function validarId($id){

    if(!is_int($id) && !is_string($id)){

        throw new Exception(
            "Identificador o cantidad no válida",
            400
        );

    }


    $id = filter_var(

        $id,

        FILTER_VALIDATE_INT,

        [
            "options" => [

                "min_range" => 1,

                "max_range" => 2147483647

            ]
        ]

    );


    if($id === false){

        throw new Exception(
            "Identificador o cantidad no válida",
            400
        );

    }

    return $id;

}


// VALIDAR SOLICITUD DEL PROVEEDOR

function validarSolicitud($datos){

    $productos = $datos["productos"] ?? null;

    $observacion = $datos["observacion"] ?? "";


    // VALIDAR LIMITE DE PRODUCTOS

    if(!is_array($productos) ||
       count($productos) < 1 ||
       count($productos) > 3){

        throw new Exception(
            "Selecciona entre uno y tres productos",
            400
        );

    }


    // VALIDAR OBSERVACION

    if(!is_string($observacion) ||
       strlen($observacion) > 255){

        throw new Exception(
            "La observación no es válida",
            400
        );

    }


    $productosValidados = [];

    $ids = [];


    foreach($productos as $producto){

        if(!is_array($producto)){

            throw new Exception(
                "Producto no válido",
                400
            );

        }


        $id = validarId(

            $producto["id_producto"] ?? null

        );


        $cantidad = validarId(

            $producto["cantidad"] ?? null

        );


        // EVITAR PRODUCTOS REPETIDOS

        if(in_array($id, $ids, true)){

            throw new Exception(
                "No puedes repetir productos",
                400
            );

        }


        $ids[] = $id;


        $productosValidados[] = [

            "id_producto" => $id,

            "cantidad" => $cantidad

        ];

    }


    return [

        "productos" => $productosValidados,

        "observacion" => trim($observacion)

    ];

}


// VALIDAR RESPUESTA DEL ADMINISTRADOR

function validarRespuesta($datos){

    $detalles = $datos["detalles"] ?? null;


    if(!is_array($detalles) ||
       count($detalles) < 1 ||
       count($detalles) > 3){

        throw new Exception(
            "Debes responder entre uno y tres productos",
            400
        );

    }


    $ids = [];

    $detallesValidados = [];


    foreach($detalles as $detalle){

        if(!is_array($detalle)){

            throw new Exception(
                "Detalle no válido",
                400
            );

        }


        $id = validarId(

            $detalle["id_detalle_solicitud"] ?? null

        );


        $estado = $detalle["estado"] ?? null;


        // VALIDAR ESTADO

        if(!in_array(

            $estado,

            ["aprobado", "rechazado"],

            true

        )){

            throw new Exception(
                "Debes aprobar o rechazar cada producto",
                400
            );

        }


        // VALIDAR DETALLES REPETIDOS

        if(in_array($id, $ids, true)){

            throw new Exception(
                "No puedes repetir detalles",
                400
            );

        }


        $ids[] = $id;


        $detallesValidados[] = [

            "id_detalle_solicitud" => $id,

            "estado" => $estado

        ];

    }


    return [

        "id_solicitud" => validarId(

            $datos["id_solicitud"] ?? null

        ),

        "detalles" => $detallesValidados

    ];

}


// GESTIONAR PETICIONES

try{


    // VALIDAR SESION

    if(!isset(

        $_SESSION["id_usuario"],

        $_SESSION["rol"]

    )){

        throw new Exception(
            "Debes iniciar sesión",
            401
        );

    }


    $rol = $_SESSION["rol"];

    $metodo = $_SERVER["REQUEST_METHOD"];


    // VALIDAR PERMISOS

    if($rol !== "Administrador" &&
       $rol !== "Proveedor"){

        throw new Exception(
            "No tienes permisos",
            403
        );

    }


    $solicitud = new Solicitud();

    $idProveedor = null;


    // IDENTIFICAR PROVEEDOR

    if($rol === "Proveedor"){

        $producto = new Producto();


        $proveedor = $producto->obtenerProveedor(

            $_SESSION["id_usuario"]

        );


        if(!$proveedor){

            throw new Exception(
                "La cuenta no tiene un proveedor asociado",
                403
            );

        }


        $idProveedor = $proveedor["id_proveedor"];

    }


    switch($metodo){


        // CONSULTAR SOLICITUDES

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



        // REGISTRAR SOLICITUD

        case "POST":

            if($rol !== "Proveedor"){

                throw new Exception(
                    "Solo los proveedores pueden enviar solicitudes",
                    403
                );

            }


            $datos = validarSolicitud(leerDatos());


            $datos["id_proveedor"] = $idProveedor;


            $solicitud->guardar($datos);


            $resultado = [

                "success" => true,

                "mensaje" =>
                    "Solicitud enviada correctamente"

            ];


            http_response_code(201);

            break;



        // RESPONDER SOLICITUD

        case "PUT":

            if($rol !== "Administrador"){

                throw new Exception(
                    "Solo el administrador puede responder solicitudes",
                    403
                );

            }


            $datos = validarRespuesta(leerDatos());


            $datos["id_admin"] = $_SESSION["id_usuario"];


            $solicitud->actualizarEstado($datos);


            $resultado = [

                "success" => true,

                "mensaje" =>
                    "Decisiones registradas correctamente"

            ];


            http_response_code(200);

            break;



        default:

            throw new Exception(
                "Método HTTP no permitido",
                405
            );

    }


    echo json_encode($resultado);


}catch(PDOException $error){

    error_log($error->getMessage());


    http_response_code(500);


    echo json_encode([

        "success" => false,

        "mensaje" =>
            "Error en la base de datos. No se completó la operación"

    ]);


}catch(Throwable $error){

    $codigo = $error->getCode();


    http_response_code(

        in_array(

            $codigo,

            [400, 401, 403, 405, 409],

            true

        ) ? $codigo : 500

    );


    echo json_encode([

        "success" => false,

        "mensaje" =>

            $codigo >= 400 && $codigo <= 499

                ? $error->getMessage()

                : "Error en la solicitud"

    ]);

}