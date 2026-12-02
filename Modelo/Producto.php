<?php

require_once __DIR__ . "/../Config/conexion.php";

class Producto {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();

        $this->conexion = $conexion->conectar();
    }

    public function obtenerProductos(){

        $sql = "SELECT
                    p.id_producto,
                    p.nombre,
                    p.descripcion,
                    p.precio_venta,
                    p.stock,
                    p.imagen_url,
                    c.nombre_categoria
                FROM Productos p
                INNER JOIN Categorias c
                ON p.id_categoria = c.id_categoria
                ORDER BY p.nombre";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();
    }
}