<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

header("Cache-Control: no-store");

require_once __DIR__ . "/Usuario.php";


// LEER DATOS

function leerDatos(){

    $datos = json_decode(

        file_get_contents("php://input"),

        true

    );

    if(json_last_error() !== JSON_ERROR_NONE ||
       !is_array($datos)){

        http_response_code(400);

        throw new Exception("Datos JSON incorrectos");

    }

    return $datos;

}


// VALIDAR PERMISOS DEL ADMINISTRADOR

function validarAdministrador(){

    if(!isset(

        $_SESSION["id_usuario"],

        $_SESSION["rol"]

    )){

        http_response_code(401);

        throw new Exception("Debes iniciar sesión");

    }

    if($_SESSION["rol"] !== "Administrador"){

        http_response_code(403);

        throw new Exception("No tienes permisos");

    }

}


// VALIDAR ID

function validarId($id){

    $idValidado = filter_var(

        $id,

        FILTER_VALIDATE_INT,

        [

            "options" => [

                "min_range" => 1

            ]

        ]

    );

    if($idValidado === false){

        http_response_code(400);

        throw new Exception("ID de usuario incorrecto");

    }

    return $idValidado;

}


// VALIDAR USUARIO

function validarUsuario($datos, $registro = true){

    $limites = [

        "nombre" => 100,

        "apellido" => 100,

        "documento" => 30,

        "tipo_documento" => 50,

        "telefono" => 30,

        "correo" => 100,

        "direccion" => 150

    ];

    $obligatorios = [

        "nombre",

        "documento",

        "correo"

    ];

    foreach($limites as $campo => $limite){

        $valor = $datos[$campo] ?? "";

        if(!is_string($valor)){

            http_response_code(400);

            throw new Exception(

                "Valor incorrecto para " . $campo

            );

        }

        $valor = trim($valor);

        if($valor === "" &&
           ($registro || in_array($campo, $obligatorios, true))){

            http_response_code(400);

            throw new Exception(

                "El campo " . $campo . " es obligatorio"

            );

        }

        if(mb_strlen($valor) > $limite){

            http_response_code(400);

            throw new Exception(

                "Campo demasiado largo: " . $campo

            );

        }

        $datos[$campo] = $valor === "" ? null : $valor;

    }


    // VALIDAR CORREO

    if(!filter_var(

        $datos["correo"],

        FILTER_VALIDATE_EMAIL

    )){

        http_response_code(400);

        throw new Exception("Ingrese un correo válido");

    }


    // VALIDAR FECHA

    $fechaNacimiento = $datos["fecha_nacimiento"] ?? "";

    if(!is_string($fechaNacimiento)){

        http_response_code(400);

        throw new Exception("Fecha de nacimiento incorrecta");

    }

    if($fechaNacimiento !== ""){

        $fecha = DateTimeImmutable::createFromFormat(

            "!Y-m-d",

            $fechaNacimiento

        );

        if(!$fecha ||

           $fecha->format("Y-m-d") !== $fechaNacimiento ||

           $fecha > new DateTimeImmutable("today")){

            http_response_code(400);

            throw new Exception(

                "Fecha de nacimiento incorrecta"

            );

        }

        $datos["fecha_nacimiento"] = $fechaNacimiento;

    }else{

        if($registro){

            http_response_code(400);

            throw new Exception(

                "La fecha de nacimiento es obligatoria"

            );

        }

        $datos["fecha_nacimiento"] = null;

    }


    // VALIDAR CONTRASEÑA SOLO EN REGISTRO

    if($registro){

        $contrasena = $datos["contrasena"] ?? null;

        $confirmar = $datos["confirmarContrasena"] ?? null;

        if(!is_string($contrasena) ||

           !is_string($confirmar) ||

           trim($contrasena) === "" ||

           strlen($contrasena) < 8 ||

           strlen($contrasena) > 72){

            http_response_code(400);

            throw new Exception(

                "La contraseña debe tener entre 8 y 72 bytes"

            );

        }

        if($contrasena !== $confirmar){

            http_response_code(400);

            throw new Exception(

                "Las contraseñas no coinciden"

            );

        }

    }

    return $datos;

}


// PROCESAR PETICIONES

try{

    $metodo = $_SERVER["REQUEST_METHOD"];

    if(in_array($metodo, ["GET", "PUT", "DELETE"], true)){

        validarAdministrador();

    }

    switch($metodo){


        // CONSULTAR CLIENTES

        case "GET":

            $usuario = new Usuario();

            $clientes = $usuario->obtenerClientes();

            http_response_code(200);

            echo json_encode([

                "success" => true,

                "rol" => $_SESSION["rol"],

                "clientes" => $clientes

            ]);

            break;


        // REGISTRAR CLIENTES

        case "POST":

            $datos = leerDatos();

            $datos = validarUsuario($datos, true);

            $usuario = new Usuario();

            $usuarioExistente = $usuario->buscarCorreo(

                $datos["correo"]

            );

            if($usuarioExistente){

                http_response_code(409);

                throw new Exception(

                    "El correo ya se encuentra registrado"

                );

            }

            $usuario->guardar($datos);

            http_response_code(201);

            echo json_encode([

                "success" => true,

                "mensaje" => "Cuenta registrada correctamente"

            ]);

            break;


        // EDITAR CLIENTE

        case "PUT":

            $datos = leerDatos();

            $datos["id_usuario"] = validarId(

                $datos["id_usuario"] ?? null

            );

            $datos = validarUsuario($datos, false);

            $usuario = new Usuario();

            $usuarioExistente = $usuario->buscarCorreo(

                $datos["correo"]

            );

            if($usuarioExistente &&

               (int)$usuarioExistente["id_usuario"] !==

               $datos["id_usuario"]){

                http_response_code(409);

                throw new Exception(

                    "El correo pertenece a otra cuenta"

                );

            }

            if(!$usuario->editarCliente($datos)){

                http_response_code(404);

                throw new Exception(

                    "No se encontró el cliente"

                );

            }

            http_response_code(200);

            echo json_encode([

                "success" => true,

                "mensaje" => "Usuario actualizado correctamente"

            ]);

            break;


        // ELIMINAR CLIENTE

        case "DELETE":

            $datos = leerDatos();

            $idUsuario = validarId(

                $datos["id_usuario"] ?? null

            );

            if($idUsuario === (int)$_SESSION["id_usuario"]){

                http_response_code(403);

                throw new Exception(

                    "No puedes eliminar tu propia cuenta"

                );

            }

            $usuario = new Usuario();

            if(!$usuario->eliminarCliente($idUsuario)){

                http_response_code(404);

                throw new Exception(

                    "No se encontró el cliente"

                );

            }

            http_response_code(200);

            echo json_encode([

                "success" => true,

                "mensaje" => "Usuario eliminado correctamente"

            ]);

            break;


        default:

            http_response_code(405);

            throw new Exception(

                "Método no permitido"

            );

    }


}catch(PDOException $error){

    error_log($error->getMessage());

    if((string)$error->getCode() === "23000"){

        http_response_code(409);

        $mensaje =

            "Los datos entran en conflicto con otro registro " .

            "o existen registros asociados al cliente.";

    }else{

        http_response_code(500);

        $mensaje = "Error en la base de datos";

    }

    echo json_encode([

        "success" => false,

        "mensaje" => $mensaje

    ]);


}catch(DomainException $error){

    http_response_code(409);

    echo json_encode([

        "success" => false,

        "mensaje" => $error->getMessage()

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