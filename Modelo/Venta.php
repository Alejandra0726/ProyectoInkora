<?php

require_once __DIR__ . "/../Config/conexion.php";

class Venta {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();
        $this->conexion = $conexion->conectar();

    }


    // CONSULTAR VENTAS

    public function obtenerVentas(){

        $sql = "SELECT

                    v.id_venta,
                    v.fecha,
                    v.total,

                    CONCAT_WS(' ', c.nombre, c.apellido) AS cliente,

                    u.nombre AS vendedor,

                    r.nombre_rol AS rol,

                    m.nombre_metodo AS metodo_pago,

                    (SELECT COUNT(*)
                     FROM Facturas f
                     WHERE f.id_venta = v.id_venta
                    ) AS cantidad_facturas

                FROM Ventas v

                INNER JOIN usuarios c
                    ON v.id_cliente = c.id_usuario

                INNER JOIN Usuarios u
                    ON v.id_usuario = u.id_usuario

                INNER JOIN Roles r
                    ON u.id_rol = r.id_rol

                INNER JOIN Metodos_Pago m
                    ON v.id_metodo = m.id_metodo

                ORDER BY v.fecha DESC, v.id_venta DESC";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // CONSULTAR UNA VENTA

    public function obtenerVenta($idVenta){

        $sql = "SELECT

                    v.id_venta,
                    v.fecha,
                    v.total,

                    CONCAT_WS(' ', c.nombre, c.apellido) AS cliente,

                    u.nombre AS vendedor,

                    r.nombre_rol AS rol,

                    m.nombre_metodo AS metodo_pago

                FROM Ventas v

                INNER JOIN usuarios c
                    ON v.id_cliente = c.id_usuario

                INNER JOIN Usuarios u
                    ON v.id_usuario = u.id_usuario

                INNER JOIN Roles r
                    ON u.id_rol = r.id_rol

                INNER JOIN Metodos_Pago m
                    ON v.id_metodo = m.id_metodo

                WHERE v.id_venta = :id_venta";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_venta" => $idVenta

        ]);

        return $consulta->fetch();

    }


    // CONSULTAR PRODUCTOS DE UNA VENTA

    public function obtenerDetalle($idVenta){

        $sql = "SELECT

                    d.id_detalle_venta,
                    d.id_producto,
                    p.nombre AS producto,
                    p.imagen_url,
                    d.cantidad,
                    d.precio_unitario,
                    d.subtotal

                FROM Detalle_Venta d

                INNER JOIN Productos p
                    ON d.id_producto = p.id_producto

                WHERE d.id_venta = :id_venta

                ORDER BY d.id_detalle_venta";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_venta" => $idVenta

        ]);

        return $consulta->fetchAll();

    }


    // CONSULTAR FACTURAS DE UNA VENTA

    public function obtenerFacturas($idVenta){

        $sql = "SELECT

                    id_factura,
                    numero_factura,
                    fecha_emision,
                    total

                FROM Facturas

                WHERE id_venta = :id_venta

                ORDER BY id_factura";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_venta" => $idVenta

        ]);

        return $consulta->fetchAll();

    }

}