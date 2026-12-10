<?php

require_once __DIR__ . "/../Config/conexion.php";

class Compra {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();
        $this->conexion = $conexion->conectar();

    }


    // CONSULTAR METODO DE PAGO

    public function obtenerMetodosPago(){

        $sql = "SELECT id_metodo, nombre_metodo
                FROM Metodos_Pago
                WHERE nombre_metodo = 'Efectivo'";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // CONSULTAR CARRITO PARA REALIZAR LA COMPRA

    public function obtenerCarrito($idUsuario, $rol, $idCarrito){

        if($rol === 4){

            $sql = "SELECT ca.*

                    FROM Carrito ca

                    INNER JOIN usuarios c
                        ON ca.id_cliente = c.id_usuario

                    WHERE c.id_usuario = :id_usuario
                    AND c.id_rol = 4
                    AND ca.id_carrito = :id_carrito
                    AND ca.id_vendedor IS NULL
                    AND ca.estado = 'activo'

                    FOR UPDATE";

        }else{

            $sql = "SELECT *

                    FROM Carrito

                    WHERE id_vendedor = :id_usuario
                    AND id_carrito = :id_carrito
                    AND estado = 'activo'

                    FOR UPDATE";

        }

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_usuario" => $idUsuario,

            ":id_carrito" => $idCarrito

        ]);

        return $consulta->fetch();

    }


    // CONSULTAR PRODUCTOS DEL CARRITO

    public function obtenerProductos($idCarrito){

        $sql = "SELECT

                    d.id_producto,
                    d.cantidad,
                    d.precio_unitario,
                    p.nombre,
                    p.stock,

                    (d.cantidad * d.precio_unitario) AS subtotal

                FROM Detalle_Carrito d

                INNER JOIN Productos p
                    ON d.id_producto = p.id_producto

                WHERE d.id_carrito = :id_carrito

                ORDER BY d.id_producto

                FOR UPDATE";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_carrito" => $idCarrito

        ]);

        return $consulta->fetchAll();

    }


    // DESCONTAR EXISTENCIAS

    public function descontarStock($idProducto, $cantidad){

        $sql = "UPDATE Productos

                SET stock = stock - :cantidad

                WHERE id_producto = :id_producto

                AND stock >= :cantidadDisponible";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":cantidad" => $cantidad,

            ":id_producto" => $idProducto,

            ":cantidadDisponible" => $cantidad

        ]);

        return $consulta->rowCount() > 0;

    }


    // REGISTRAR VENTA

    public function registrarVenta($datos){

        $sql = "INSERT INTO Ventas (

                    total,
                    id_cliente,
                    id_usuario,
                    id_metodo

                ) VALUES (

                    :total,
                    :id_cliente,
                    :id_usuario,
                    :id_metodo

                )";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":total" => $datos["total"],

            ":id_cliente" => $datos["id_cliente"],

            ":id_usuario" => $datos["id_usuario"],

            ":id_metodo" => $datos["id_metodo"]

        ]);

        return $this->conexion->lastInsertId();

    }


    // REGISTRAR DETALLE DE LA VENTA

    public function registrarDetalle($idVenta, $producto){

        $sql = "INSERT INTO Detalle_Venta (

                    id_venta,
                    id_producto,
                    cantidad,
                    precio_unitario

                ) VALUES (

                    :id_venta,
                    :id_producto,
                    :cantidad,
                    :precio_unitario

                )";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([

            ":id_venta" => $idVenta,

            ":id_producto" => $producto["id_producto"],

            ":cantidad" => $producto["cantidad"],

            ":precio_unitario" => $producto["precio_unitario"]

        ]);

    }


    // GENERAR FACTURA INTERNA

    public function generarFactura($idVenta, $total){

        $numeroFactura = "FV-" . date("Ymd") . "-" . $idVenta;

        $sql = "INSERT INTO Facturas (

                    id_venta,
                    numero_factura,
                    total

                ) VALUES (

                    :id_venta,
                    :numero_factura,
                    :total

                )";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_venta" => $idVenta,

            ":numero_factura" => $numeroFactura,

            ":total" => $total

        ]);

        return $numeroFactura;

    }


    // FINALIZAR CARRITO

    public function finalizarCarrito($idCarrito){

        $sql = "UPDATE Carrito

                SET estado = 'finalizado'

                WHERE id_carrito = :id_carrito

                AND estado = 'activo'";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_carrito" => $idCarrito

        ]);

        return $consulta->rowCount() > 0;

    }


    // CONFIRMAR COMPRA

    public function confirmarCompra(
        $idUsuario,
        $rol,
        $idCarrito,
        $idMetodo
    ){

        $this->conexion->beginTransaction();

        try{

            // VERIFICAR USUARIO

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

                http_response_code(403);

                throw new Exception("Cuenta no disponible");

            }


            // VERIFICAR CARRITO

            $carrito = $this->obtenerCarrito(

                $idUsuario,

                $rol,

                $idCarrito

            );

            if(!$carrito){

                http_response_code(409);

                throw new Exception(
                    "El carrito no existe o la compra ya fue realizada"
                );

            }


            // VERIFICAR CLIENTE

            if(empty($carrito["id_cliente"])){

                http_response_code(400);

                throw new Exception(
                    "Debes seleccionar un cliente"
                );

            }


            // VERIFICAR METODO DE PAGO

            $sql = "SELECT id_metodo

                    FROM Metodos_Pago

                    WHERE id_metodo = :id_metodo

                    AND nombre_metodo = 'Efectivo'";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_metodo" => $idMetodo

            ]);

            if(!$consulta->fetch()){

                http_response_code(400);

                throw new Exception(
                    "Metodo de pago no disponible"
                );

            }


            // CONSULTAR PRODUCTOS

            $productos = $this->obtenerProductos(

                $carrito["id_carrito"]

            );


            if(count($productos) === 0){

                http_response_code(400);

                throw new Exception(
                    "El carrito esta vacio"
                );

            }


            // VALIDAR CANTIDADES Y PRECIOS

            foreach($productos as $producto){

                if((int)$producto["cantidad"] < 1 ||
                   (float)$producto["precio_unitario"] < 0){

                    http_response_code(400);

                    throw new Exception(
                        "El carrito contiene datos incorrectos"
                    );

                }


                if($producto["cantidad"] > $producto["stock"]){

                    http_response_code(409);

                    throw new Exception(

                        "No hay suficientes existencias de: " .

                        $producto["nombre"]

                    );

                }

            }


            // CALCULAR TOTAL DESDE MYSQL

            $sql = "SELECT SUM(cantidad * precio_unitario) AS total

                    FROM Detalle_Carrito

                    WHERE id_carrito = :id_carrito";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_carrito" => $idCarrito

            ]);

            $resultado = $consulta->fetch();

            $total = $resultado["total"];


            if($total === null ||
               $total < 0 ||
               $total > 99999999.99){

                http_response_code(400);

                throw new Exception(
                    "El total de la compra no es valido"
                );

            }


            // REGISTRAR VENTA

            $datosVenta = [

                "total" => $total,

                "id_cliente" => $carrito["id_cliente"],

                "id_usuario" => $idUsuario,

                "id_metodo" => $idMetodo

            ];


            $idVenta = $this->registrarVenta($datosVenta);


            // REGISTRAR DETALLES Y DESCONTAR STOCK

            foreach($productos as $producto){

                if(!$this->registrarDetalle(
                    $idVenta,
                    $producto
                )){

                    http_response_code(500);

                    throw new Exception(
                        "No se pudo registrar el detalle de la venta"
                    );

                }


                if(!$this->descontarStock(

                    $producto["id_producto"],

                    $producto["cantidad"]

                )){

                    http_response_code(409);

                    throw new Exception(

                        "Stock insuficiente de: " .

                        $producto["nombre"]

                    );

                }

            }


            // GENERAR FACTURA

            $numeroFactura = $this->generarFactura(

                $idVenta,

                $total

            );


            // FINALIZAR CARRITO

            if(!$this->finalizarCarrito($idCarrito)){

                http_response_code(409);

                throw new Exception(
                    "No se pudo finalizar el carrito"
                );

            }


            // CONFIRMAR TODAS LAS OPERACIONES

            $this->conexion->commit();


            return [

                "id_venta" => $idVenta,

                "numero_factura" => $numeroFactura,

                "total" => $total

            ];


        }catch(Exception $error){

            if($this->conexion->inTransaction()){

                $this->conexion->rollBack();

            }

            throw $error;

        }

    }

}