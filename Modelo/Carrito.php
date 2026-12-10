<?php

require_once __DIR__ . "/../Config/conexion.php";

class Carrito {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();
        $this->conexion = $conexion->conectar();

    }


    // IDENTIFICAR CLIENTE

    public function obtenerCliente($idUsuario){

        $sql = "SELECT id_usuario AS id_cliente
                FROM usuarios
                WHERE id_usuario = :id_usuario
                AND id_rol = 4";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ":id_usuario" => $idUsuario
        ]);

        return $consulta->fetch();
    }


    // CONSULTAR CLIENTES

    public function obtenerClientes(){

        $sql = "SELECT 
                    id_usuario AS id_cliente,
                    nombre,
                    apellido,
                    documento

                FROM usuarios

                WHERE id_rol = 4

                ORDER BY nombre";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();
    }


    // CONSULTAR CARRITO ACTIVO

    public function obtenerCarrito($idUsuario, $rol){

        if($rol === 4){

            $cliente = $this->obtenerCliente($idUsuario);

            if(!$cliente){

                throw new Exception(
                    "Cliente no encontrado",
                    404
                );

            }

            $sql = "SELECT *

                    FROM Carrito

                    WHERE id_cliente = :id
                    AND id_vendedor IS NULL
                    AND estado = 'activo'

                    ORDER BY id_carrito DESC

                    LIMIT 1";

            $id = $cliente["id_cliente"];

        }else{

            $sql = "SELECT *

                    FROM Carrito

                    WHERE id_vendedor = :id
                    AND estado = 'activo'

                    ORDER BY id_carrito DESC

                    LIMIT 1";

            $id = $idUsuario;
        }

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id" => $id

        ]);

        return $consulta->fetch();
    }


    // CREAR CARRITO

    public function crearCarrito($idUsuario, $rol){

        $idCliente = null;

        $idVendedor = null;


        if($rol === 4){

            $cliente = $this->obtenerCliente($idUsuario);

            if(!$cliente){

                throw new Exception(
                    "Cliente no encontrado",
                    404
                );

            }

            $idCliente = $cliente["id_cliente"];

        }else{

            $idVendedor = $idUsuario;

        }


        $sql = "INSERT INTO Carrito (

                    id_cliente,
                    id_vendedor,
                    estado

                )

                VALUES (

                    :id_cliente,
                    :id_vendedor,
                    'activo'

                )";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_cliente" => $idCliente,

            ":id_vendedor" => $idVendedor

        ]);

        return $this->conexion->lastInsertId();
    }


    // BLOQUEAR USUARIO DURANTE LA OPERACION

    public function bloquearUsuario($idUsuario, $rol){

        $sql = "SELECT id_usuario

                FROM Usuarios

                WHERE id_usuario = :id_usuario
                AND id_rol = :id_rol

                FOR UPDATE";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_usuario" => $idUsuario,

            ":id_rol" => $rol

        ]);

        if(!$consulta->fetch()){

            throw new Exception(
                "Cuenta no disponible",
                403
            );

        }
    }


    // CONSULTAR PRODUCTOS DEL CARRITO

    public function obtenerProductos($idUsuario, $rol){

        $carrito = $this->obtenerCarrito(
            $idUsuario,
            $rol
        );

        if(!$carrito){

            return [];

        }


        $sql = "SELECT

                    d.id_detalle_carrito,
                    d.id_producto,
                    d.cantidad,
                    d.precio_unitario,
                    p.nombre,
                    p.descripcion,
                    p.imagen_url,
                    p.stock,
                    c.nombre_categoria,

                    d.cantidad * d.precio_unitario AS subtotal

                FROM Detalle_Carrito d

                INNER JOIN Productos p
                    ON d.id_producto = p.id_producto

                LEFT JOIN Categorias c
                    ON p.id_categoria = c.id_categoria

                WHERE d.id_carrito = :id_carrito

                ORDER BY d.id_detalle_carrito DESC";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_carrito" => $carrito["id_carrito"]

        ]);

        return $consulta->fetchAll();
    }


    // AGREGAR, EDITAR O ELIMINAR PRODUCTOS

    public function gestionarProducto(
        $idUsuario,
        $rol,
        $idProducto,
        $cantidad,
        $metodo
    ){

        $this->conexion->beginTransaction();

        try{

            $this->bloquearUsuario(
                $idUsuario,
                $rol
            );


            // CONSULTAR CARRITO

            $carrito = $this->obtenerCarrito(
                $idUsuario,
                $rol
            );


            // CREAR CARRITO SI NO EXISTE

            if(!$carrito){

                if($metodo !== "POST"){

                    throw new Exception(
                        "Carrito no encontrado",
                        404
                    );

                }

                $idCarrito = $this->crearCarrito(
                    $idUsuario,
                    $rol
                );

            }else{

                $idCarrito = $carrito["id_carrito"];

            }


            // VERIFICAR SI EL PRODUCTO YA ESTA AGREGADO

            $sql = "SELECT
                        id_detalle_carrito,
                        cantidad

                    FROM Detalle_Carrito

                    WHERE id_carrito = :id_carrito
                    AND id_producto = :id_producto

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_carrito" => $idCarrito,

                ":id_producto" => $idProducto

            ]);

            $detalle = $consulta->fetch();


            // ELIMINAR PRODUCTO

            if($metodo === "DELETE"){

                if(!$detalle){

                    throw new Exception(
                        "Producto no encontrado",
                        404
                    );

                }


                $sql = "DELETE FROM Detalle_Carrito

                        WHERE id_carrito = :id_carrito

                        AND id_producto = :id_producto";

                $consulta = $this->conexion->prepare($sql);

                $consulta->execute([

                    ":id_carrito" => $idCarrito,

                    ":id_producto" => $idProducto

                ]);

            }else{


                // CONSULTAR PRECIO Y EXISTENCIAS

                $sql = "SELECT
                            id_producto,
                            precio_venta,
                            stock

                        FROM Productos

                        WHERE id_producto = :id_producto

                        FOR UPDATE";

                $consulta = $this->conexion->prepare($sql);

                $consulta->execute([

                    ":id_producto" => $idProducto

                ]);

                $producto = $consulta->fetch();


                if(!$producto){

                    throw new Exception(
                        "Producto no encontrado",
                        404
                    );

                }


                // SUMAR CANTIDAD SI YA ESTA AGREGADO

                if($metodo === "POST" && $detalle){

                    $cantidad += (int)$detalle["cantidad"];

                }


                // VALIDAR EXISTENCIAS DISPONIBLES

                if($cantidad > (int)$producto["stock"]){

                    throw new Exception(

                        "No hay suficientes unidades disponibles",

                        409

                    );

                }


                // VALIDAR PRODUCTO PARA EDITAR

                if($metodo === "PUT" && !$detalle){

                    throw new Exception(

                        "El producto no está en el carrito",

                        404

                    );

                }


                // ACTUALIZAR PRODUCTO EXISTENTE

                if($detalle){

                    $sql = "UPDATE Detalle_Carrito

                            SET cantidad = :cantidad,

                                precio_unitario = :precio

                            WHERE id_carrito = :id_carrito

                            AND id_producto = :id_producto";

                }else{


                    // AGREGAR NUEVO PRODUCTO

                    $sql = "INSERT INTO Detalle_Carrito (

                                id_carrito,
                                id_producto,
                                cantidad,
                                precio_unitario

                            )

                            VALUES (

                                :id_carrito,
                                :id_producto,
                                :cantidad,
                                :precio

                            )";

                }


                $consulta = $this->conexion->prepare($sql);

                $consulta->execute([

                    ":id_carrito" => $idCarrito,

                    ":id_producto" => $idProducto,

                    ":cantidad" => $cantidad,

                    ":precio" => $producto["precio_venta"]

                ]);

            }


            $this->conexion->commit();

            return true;


        }catch(Throwable $error){

            if($this->conexion->inTransaction()){

                $this->conexion->rollBack();

            }

            throw $error;

        }
    }


    // ASIGNAR CLIENTE AL CARRITO DEL VENDEDOR

    public function asignarCliente($idUsuario, $idCliente){

        $this->conexion->beginTransaction();

        try{


            // VERIFICAR VENDEDOR

            $this->bloquearUsuario($idUsuario, 3);


            // VERIFICAR CLIENTE EN USUARIOS

            $sql = "SELECT id_usuario AS id_cliente

                    FROM usuarios

                    WHERE id_usuario = :id_cliente

                    AND id_rol = 4

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_cliente" => $idCliente

            ]);


            if(!$consulta->fetch()){

                throw new Exception(

                    "Cliente no encontrado",

                    404

                );

            }


            // OBTENER CARRITO DEL VENDEDOR

            $carrito = $this->obtenerCarrito(
                $idUsuario,
                3
            );


            $idCarrito = $carrito

                ? $carrito["id_carrito"]

                : $this->crearCarrito($idUsuario, 3);


            // ASIGNAR CLIENTE AL CARRITO

            $sql = "UPDATE Carrito

                    SET id_cliente = :id_cliente

                    WHERE id_carrito = :id_carrito

                    AND id_vendedor = :id_vendedor

                    AND estado = 'activo'";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_cliente" => $idCliente,

                ":id_carrito" => $idCarrito,

                ":id_vendedor" => $idUsuario

            ]);


            $this->conexion->commit();

            return true;


        }catch(Throwable $error){

            if($this->conexion->inTransaction()){

                $this->conexion->rollBack();

            }

            throw $error;

        }
    }
}