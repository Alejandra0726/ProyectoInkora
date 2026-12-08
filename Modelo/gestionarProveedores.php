<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/Proveedor.php";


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

    $idProveedor = filter_var(

        $id,

        FILTER_VALIDATE_INT,

        ["options" => ["min_range" => 1]]

    );

    if($idProveedor === false){

        http_response_code(400);

        throw new Exception("El identificador no es válido");

    }

    return $idProveedor;

}


// VALIDAR PROVEEDOR

function validarProveedor($datos){

    $nombre = $datos["nombre"] ?? null;
    $nit = $datos["nit"] ?? null;
    $telefono = $datos["telefono"] ?? null;
    $correo = $datos["correo"] ?? null;
    $direccion = $datos["direccion"] ?? null;


    if(!is_string($nombre) ||
       trim($nombre) === "" ||
       strlen($nombre) > 100){

        http_response_code(400);

        throw new Exception("Ingrese un nombre válido");

    }


    if(!is_string($nit) ||
       strlen($nit) > 30 ||
       !preg_match('/^\d+(-\d)?$/', trim($nit))){

        http_response_code(400);

        throw new Exception("Ingrese un NIT válido");

    }


    if(!is_string($telefono) ||
       !preg_match('/^\d{7,15}$/', trim($telefono))){

        http_response_code(400);

        throw new Exception("Ingrese un teléfono válido");

    }


    if(!is_string($correo) ||
       strlen($correo) > 100 ||
       !filter_var(trim($correo), FILTER_VALIDATE_EMAIL)){

        http_response_code(400);

        throw new Exception("Ingrese un correo válido");

    }


    if(!is_string($direccion) ||
       trim($direccion) === "" ||
       strlen($direccion) > 150){

        http_response_code(400);

        throw new Exception("Ingrese una dirección válida");

    }


    return [

        "nombre" => trim($nombre),
        "nit" => trim($nit),
        "telefono" => trim($telefono),
        "correo" => trim($correo),
        "direccion" => trim($direccion)

    ];

}


// VALIDAR CONTRASEÑA

function validarContrasena($datos){

    $contrasena = $datos["contrasena"] ?? null;

    $confirmar = $datos["confirmarContrasena"] ?? null;


    if(!is_string($contrasena) ||
       strlen($contrasena) < 8 ||
       strlen($contrasena) > 72 ||
       strpos($contrasena, "\0") !== false){

        http_response_code(400);

        throw new Exception(
            "Ingrese una contraseña válida de mínimo 8 caracteres"
        );

    }


    if($contrasena !== $confirmar){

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

    $proveedor = new Proveedor();


    switch($metodo){


        // CONSULTAR PROVEEDORES

        case "GET":

            $resultado = [

                "success" => true,

                "proveedores" =>
                    $proveedor->obtenerProveedores()

            ];

            http_response_code(200);

            break;



        // REGISTRAR PROVEEDOR

        case "POST":

            $datosRecibidos = leerDatos();

            $datos = validarProveedor($datosRecibidos);

            $datos["contrasena"] =
                validarContrasena($datosRecibidos);


            if($proveedor->verificarCorreo($datos["correo"])){

                http_response_code(409);

                throw new Exception(
                    "El correo ya está registrado"
                );

            }


            if($proveedor->verificarNit($datos["nit"])){

                http_response_code(409);

                throw new Exception(
                    "El NIT ya está registrado"
                );

            }


            if(!$proveedor->guardar($datos)){

                http_response_code(500);

                throw new Exception(
                    "No se pudo registrar el proveedor"
                );

            }


            $resultado = [

                "success" => true,

                "mensaje" => "Proveedor registrado correctamente"

            ];

            http_response_code(201);

            break;



        // EDITAR PROVEEDOR

        case "PUT":

            $datos = leerDatos();

            $idProveedor = validarId(
                $datos["id_proveedor"] ?? null
            );

            $datos = validarProveedor($datos);

            $datos["id_proveedor"] = $idProveedor;


            $registro = $proveedor->obtenerProveedor(
                $idProveedor
            );


            if(!$registro){

                http_response_code(404);

                throw new Exception("Proveedor no encontrado");

            }


            if($proveedor->verificarCorreo(

                $datos["correo"],
                $registro["id_usuario"]

            )){

                http_response_code(409);

                throw new Exception(
                    "El correo pertenece a otra cuenta"
                );

            }


            if($proveedor->verificarNit(

                $datos["nit"],
                $idProveedor

            )){

                http_response_code(409);

                throw new Exception(
                    "El NIT pertenece a otro proveedor"
                );

            }


            if(!$proveedor->editar($datos)){

                http_response_code(404);

                throw new Exception("Proveedor no encontrado");

            }


            $resultado = [

                "success" => true,

                "mensaje" => "Proveedor actualizado correctamente"

            ];

            http_response_code(200);

            break;



        // ELIMINAR PROVEEDOR

        case "DELETE":

            $datos = leerDatos();

            $idProveedor = validarId(
                $datos["id_proveedor"] ?? null
            );


            if(!$proveedor->obtenerProveedor($idProveedor)){

                http_response_code(404);

                throw new Exception("Proveedor no encontrado");

            }


            if(!$proveedor->eliminar($idProveedor)){

                http_response_code(409);

                throw new Exception(
                    "No se pudo eliminar el proveedor"
                );

            }


            $resultado = [

                "success" => true,

                "mensaje" => "Proveedor eliminado correctamente"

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
                "No se puede eliminar el proveedor porque tiene registros asociados";

        }else{

            $mensaje = "El correo o NIT ya está registrado";

        }

    }else{

        http_response_code(500);

        $mensaje = "Error en la base de datos";

    }


    echo json_encode([

        "success" => false,

        "mensaje" => $mensaje

    ]);


}catch(Throwable $error){

    if(http_response_code() < 400){

        http_response_code(500);

        error_log($error->getMessage());

        $mensaje = "Error interno del servidor";

    }else{

        $mensaje = $error->getMessage();

    }


    echo json_encode([

        "success" => false,

        "mensaje" => $mensaje

    ]);

}