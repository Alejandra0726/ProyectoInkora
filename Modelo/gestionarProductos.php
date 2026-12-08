<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/Producto.php";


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


// VALIDAR PRECIO

function validarPrecio($precio){

    if(!is_numeric($precio) ||
       $precio < 0 ||
       $precio > 99999999.99 ||
       !preg_match('/^\d+(\.\d{1,2})?$/', (string)$precio)){

        http_response_code(400);

        throw new Exception("Ingrese un precio válido");

    }

    return $precio;

}


// VALIDAR STOCK

function validarStock($stock){

    $stock = filter_var(

        $stock,

        FILTER_VALIDATE_INT,

        ["options" => [

            "min_range" => 0,

            "max_range" => 2147483647

        ]]

    );

    if($stock === false){

        http_response_code(400);

        throw new Exception(

            "Ingrese una cantidad de stock válida"

        );

    }

    return $stock;

}


// VALIDAR PRODUCTO

function validarProducto($datos){

    $nombre = $datos["nombre"] ?? null;

    $descripcion = $datos["descripcion"] ?? "";

    $imagen = $datos["imagen_url"] ?? "";


    // VALIDAR NOMBRE

    if(!is_string($nombre) ||
       trim($nombre) === "" ||
       strlen($nombre) > 100){

        http_response_code(400);

        throw new Exception("Ingrese un nombre válido");

    }


    // VALIDAR DESCRIPCION

    if(!is_string($descripcion) ||
       strlen($descripcion) > 255){

        http_response_code(400);

        throw new Exception(

            "Ingrese una descripción válida"

        );

    }


    // VALIDAR IMAGEN

    if(!is_string($imagen) ||
       strlen($imagen) > 500){

        http_response_code(400);

        throw new Exception("Ingrese una imagen válida");

    }

    $imagen = trim($imagen);

    if($imagen !== "" &&
       (!filter_var($imagen, FILTER_VALIDATE_URL) ||
        !preg_match('/^https?:\/\//i', $imagen))){

        http_response_code(400);

        throw new Exception(

            "Ingrese una URL de imagen válida"

        );

    }


    return [

        "nombre" => trim($nombre),

        "descripcion" => trim($descripcion),

        "precio_venta" =>
            validarPrecio($datos["precio_venta"] ?? null),

        "precio_compra" =>
            validarPrecio($datos["precio_compra"] ?? null),

        "stock" =>
            validarStock($datos["stock"] ?? null),

        "id_categoria" =>
            validarId($datos["id_categoria"] ?? null),

        "imagen_url" => $imagen

    ];

}


try{

    $metodo = $_SERVER["REQUEST_METHOD"];

    $filtro = $_GET["filtro"] ?? "todos";


    // VALIDAR METODO

    if(!in_array(

        $metodo,

        ["GET", "POST", "PUT", "DELETE"],

        true

    )){

        http_response_code(405);

        throw new Exception("Método HTTP no permitido");

    }


    $rol = $_SESSION["rol"] ?? "";

    $idProveedor = null;

    $proveedor = null;


    // VALIDAR SESION

    if($metodo !== "GET" || $filtro !== "todos"){

        if(!isset(

            $_SESSION["id_usuario"],

            $_SESSION["rol"]

        )){

            http_response_code(401);

            throw new Exception("Debes iniciar sesión");

        }


        if(!in_array(

            $rol,

            ["Administrador", "Proveedor"],

            true

        )){

            http_response_code(403);

            throw new Exception("No tienes permisos");

        }

    }


    $producto = new Producto();


    // IDENTIFICAR PROVEEDOR AUTENTICADO

    if($rol === "Proveedor" &&
       ($metodo !== "GET" || $filtro !== "todos")){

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

            switch($filtro){


                // CATALOGO PUBLICO

                case "todos":

                    $resultado = [

                        "success" => true,

                        "productos" =>
                            $producto->obtenerProductos()

                    ];

                    break;


                // PRODUCTOS DEL ADMINISTRADOR

                case "administrador":

                    if($rol !== "Administrador"){

                        http_response_code(403);

                        throw new Exception("Acceso denegado");

                    }

                    $resultado = [

                        "success" => true,

                        "productos" =>
                            $producto->obtenerProductos()

                    ];

                    break;


                // PRODUCTOS DEL PROVEEDOR

                case "misProductos":

                    if($rol !== "Proveedor"){

                        http_response_code(403);

                        throw new Exception("Acceso denegado");

                    }

                    $resultado = [

                        "success" => true,

                        "proveedor" => $proveedor["nombre"],

                        "productos" =>
                            $producto->obtenerProductosProveedor(

                                $idProveedor

                            )

                    ];

                    break;


                // CONSULTAR CATEGORIAS

                case "categorias":

                    $resultado = [

                        "success" => true,

                        "categorias" =>
                            $producto->obtenerCategorias()

                    ];

                    break;


                // CONSULTAR PROVEEDOR

                case "proveedor":

                    if($rol !== "Proveedor"){

                        http_response_code(403);

                        throw new Exception("Acceso denegado");

                    }

                    $resultado = [

                        "success" => true,

                        "proveedor" => $proveedor

                    ];

                    break;


                default:

                    http_response_code(400);

                    throw new Exception("Filtro no válido");

            }

            http_response_code(200);

            break;



        case "POST":

            if($rol !== "Proveedor"){

                http_response_code(403);

                throw new Exception(

                    "Solo los proveedores pueden registrar productos"

                );

            }


            $datos = validarProducto(leerDatos());


            // STOCK MINIMO AUTOMATICO

            $datos["stock_minimo"] = 10;


            // PROVEEDOR AUTENTICADO

            $datos["id_proveedor"] = $idProveedor;


            if(!$producto->verificarCategoria(

                $datos["id_categoria"]

            )){

                http_response_code(400);

                throw new Exception("La categoría no existe");

            }


            if(!$producto->guardar($datos)){

                http_response_code(500);

                throw new Exception(

                    "No se pudo registrar el producto"

                );

            }


            $resultado = [

                "success" => true,

                "mensaje" =>

                    "Producto registrado correctamente"

            ];

            http_response_code(201);

            break;



        case "PUT":

            $datos = leerDatos();

            $idProducto = validarId(

                $datos["id_producto"] ?? null

            );


            // ACTUALIZAR PRECIOS DEL PROVEEDOR

            if($filtro === "precios"){

                if($rol !== "Proveedor"){

                    http_response_code(403);

                    throw new Exception("No tienes permisos");

                }


                $datosPrecios = [

                    "id_producto" => $idProducto,

                    "id_proveedor" => $idProveedor,

                    "precio_compra" =>
                        validarPrecio(

                            $datos["precio_compra"] ?? null

                        ),

                    "precio_venta" =>
                        validarPrecio(

                            $datos["precio_venta"] ?? null

                        )

                ];


                if(!$producto->actualizarPrecios(

                    $datosPrecios

                )){

                    http_response_code(404);

                    throw new Exception(

                        "El producto no existe o no pertenece a tu catálogo"

                    );

                }


                $resultado = [

                    "success" => true,

                    "mensaje" =>

                        "Precios actualizados correctamente"

                ];


            // ACTUALIZAR INVENTARIO DEL ADMINISTRADOR

            }else if($rol === "Administrador"){

                if($filtro !== "inventario"){

                    http_response_code(403);

                    throw new Exception(

                        "El administrador solo puede actualizar existencias"

                    );

                }


                $datosStock = [

                    "id_producto" => $idProducto,

                    "stock" =>
                        validarStock(

                            $datos["stock"] ?? null

                        ),

                    "stock_minimo" =>
                        validarStock(

                            $datos["stock_minimo"] ?? null

                        )

                ];


                if(!$producto->actualizarStock($datosStock)){

                    http_response_code(404);

                    throw new Exception(

                        "Producto no encontrado"

                    );

                }


                $resultado = [

                    "success" => true,

                    "mensaje" =>

                        "Stock actualizado correctamente"

                ];


            // EDITAR PRODUCTO DEL PROVEEDOR

            }else{

                if($rol !== "Proveedor"){

                    http_response_code(403);

                    throw new Exception("Acceso denegado");

                }


                $datos = validarProducto($datos);

                $datos["id_producto"] = $idProducto;

                $datos["id_proveedor"] = $idProveedor;


                // NO SE RECIBE NI SE MODIFICA EL STOCK MINIMO


                if(!$producto->verificarCategoria(

                    $datos["id_categoria"]

                )){

                    http_response_code(400);

                    throw new Exception(

                        "La categoría no existe"

                    );

                }


                if(!$producto->editar($datos)){

                    http_response_code(404);

                    throw new Exception(

                        "El producto no existe o no pertenece a tu catálogo"

                    );

                }


                $resultado = [

                    "success" => true,

                    "mensaje" =>

                        "Producto actualizado correctamente"

                ];

            }

            http_response_code(200);

            break;



        case "DELETE":

            $datos = leerDatos();

            $idProducto = validarId(

                $datos["id_producto"] ?? null

            );


            if($rol === "Administrador"){

                $eliminado = $producto->eliminar(

                    $idProducto

                );

            }else{

                $eliminado = $producto->eliminar(

                    $idProducto,

                    $idProveedor

                );

            }


            if(!$eliminado){

                http_response_code(404);

                throw new Exception(

                    "Producto no encontrado o sin permisos"

                );

            }


            $resultado = [

                "success" => true,

                "mensaje" =>

                    "Producto eliminado correctamente"

            ];

            http_response_code(200);

            break;

    }


    echo json_encode($resultado);


}catch(PDOException $error){

    error_log($error->getMessage());


    if($error->getCode() === "23000"){

        http_response_code(409);

        echo json_encode([

            "success" => false,

            "mensaje" =>

                "El producto tiene registros relacionados o existe una relación inválida"

        ]);

    }else{

        http_response_code(500);

        echo json_encode([

            "success" => false,

            "mensaje" => "Error en la base de datos"

        ]);

    }


}catch(Exception $error){

    if(http_response_code() < 400){

        http_response_code(500);

    }

    echo json_encode([

        "success" => false,

        "mensaje" => $error->getMessage()

    ]);

}