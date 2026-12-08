<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/Vendedor.php";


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


// VALIDAR VENDEDOR

function validarVendedor($datos){

    $nombre = $datos["nombre"] ?? null;
    $correo = $datos["correo"] ?? null;

    if(!is_string($nombre) ||
       trim($nombre) === "" ||
       strlen($nombre) > 100){

        http_response_code(400);

        throw new Exception("Ingrese un nombre válido");

    }

    if(!is_string($correo) ||
       strlen($correo) > 100 ||
       !filter_var(trim($correo), FILTER_VALIDATE_EMAIL)){

        http_response_code(400);

        throw new Exception("Ingrese un correo válido");

    }

    return [

        "nombre" => trim($nombre),
        "correo" => trim($correo)

    ];

}


// VALIDAR CONTRASEÑA

function validarContrasena($datos){

    $contrasena = $datos["contrasena"] ?? null;

    $confirmacion = $datos["confirmarContrasena"] ?? null;

    if(!is_string($contrasena) ||
       strlen($contrasena) < 8 ||
       strlen($contrasena) > 72 ||
       strpos($contrasena, "\0") !== false){

        http_response_code(400);

        throw new Exception(
            "Ingrese una contraseña válida de mínimo 8 caracteres"
        );

    }

    if($contrasena !== $confirmacion){

        http_response_code(400);

        throw new Exception("Las contraseñas no coinciden");

    }

    return $contrasena;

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

    $vendedor = new Vendedor();


    switch($metodo){


        // CONSULTAR VENDEDORES

        case "GET":

            $resultado = [

                "success" => true,

                "vendedores" => $vendedor->obtenerVendedores()

            ];

            http_response_code(200);

            break;



        // REGISTRAR VENDEDOR

        case "POST":

            $datos = leerDatos();

            $datosVendedor = validarVendedor($datos);

            $datosVendedor["contrasena"] =
                validarContrasena($datos);


            if($vendedor->verificarCorreo(
                $datosVendedor["correo"]
            )){

                http_response_code(409);

                throw new Exception(
                    "El correo ya se encuentra registrado"
                );

            }


            if(!$vendedor->guardar($datosVendedor)){

                http_response_code(500);

                throw new Exception(
                    "No se pudo registrar el vendedor"
                );

            }


            $resultado = [

                "success" => true,

                "mensaje" => "Vendedor registrado correctamente"

            ];

            http_response_code(201);

            break;



        // EDITAR VENDEDOR

        case "PUT":

            $datos = leerDatos();

            $idUsuario = validarId(
                $datos["id_usuario"] ?? null
            );


            if(!$vendedor->verificarVendedor($idUsuario)){

                http_response_code(404);

                throw new Exception("Vendedor no encontrado");

            }


            $datosVendedor = validarVendedor($datos);

            $datosVendedor["id_usuario"] = $idUsuario;


            if($vendedor->verificarCorreo(
                $datosVendedor["correo"],
                $idUsuario
            )){

                http_response_code(409);

                throw new Exception(
                    "El correo pertenece a otra cuenta"
                );

            }


            if(!$vendedor->editar($datosVendedor)){

                http_response_code(404);

                throw new Exception(
                    "No se pudo actualizar el vendedor"
                );

            }


            $resultado = [

                "success" => true,

                "mensaje" => "Vendedor actualizado correctamente"

            ];

            http_response_code(200);

            break;



        // ELIMINAR VENDEDOR

        case "DELETE":

            $datos = leerDatos();

            $idUsuario = validarId(
                $datos["id_usuario"] ?? null
            );


            if(!$vendedor->verificarVendedor($idUsuario)){

                http_response_code(404);

                throw new Exception("Vendedor no encontrado");

            }


            if(!$vendedor->eliminar($idUsuario)){

                http_response_code(409);

                throw new Exception(
                    "No se pudo eliminar el vendedor"
                );

            }


            $resultado = [

                "success" => true,

                "mensaje" => "Vendedor eliminado correctamente"

            ];

            http_response_code(200);

            break;



        default:

            http_response_code(405);

            throw new Exception("Método no permitido");

    }


    echo json_encode($resultado);


}catch(PDOException $error){

    error_log($error->getMessage());


    if($error->getCode() === "23000"){

        http_response_code(409);

        if(($_SERVER["REQUEST_METHOD"] ?? "") === "DELETE"){

            $mensaje =
                "No se puede eliminar el vendedor porque tiene registros asociados";

        }else{

            $mensaje =
                "Los datos ya se encuentran registrados";

        }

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