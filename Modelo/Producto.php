<?php

require_once __DIR__ . "/../Config/conexion.php";

class Producto {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();

        $this->conexion = $conexion->conectar();

    }


    // CONSULTAR PRODUCTOS GENERALES

    public function obtenerProductos($idProveedor = null){

        $sql = "SELECT
                    p.*,
                    c.nombre_categoria,
                    pr.nombre AS nombre_proveedor

                FROM Productos p

                INNER JOIN Categorias c
                    ON p.id_categoria = c.id_categoria

                LEFT JOIN usuarios pr
                    ON p.id_proveedor = pr.id_usuario
                    AND pr.id_rol = 2";

        $parametros = [];

        if($idProveedor !== null){

            $sql .= " WHERE p.id_proveedor = :id_proveedor";

            $parametros[":id_proveedor"] = $idProveedor;

        }

        $sql .= " ORDER BY p.nombre";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute($parametros);

        return $consulta->fetchAll();

    }


    // IDENTIFICAR PROVEEDOR

    public function obtenerProveedor($idUsuario){

        $sql = "SELECT
                    id_usuario AS id_proveedor,
                    nombre

                FROM usuarios

                WHERE id_usuario = :id_usuario
                AND id_rol = 2";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_usuario" => $idUsuario

        ]);

        return $consulta->fetch();

    }


    // CONSULTAR PRODUCTOS PROPIOS DEL PROVEEDOR

    public function obtenerProductosProveedor($idProveedor){

        $sql = "SELECT
                    p.*,
                    c.nombre_categoria,
                    pp.precio_compra,
                    pp.fecha_actualizacion

                FROM Productos p

                INNER JOIN Categorias c
                    ON p.id_categoria = c.id_categoria

                LEFT JOIN Producto_Proveedor pp
                    ON p.id_producto = pp.id_producto
                    AND p.id_proveedor = pp.id_proveedor

                WHERE p.id_proveedor = :id_proveedor

                ORDER BY p.nombre";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_proveedor" => $idProveedor

        ]);

        return $consulta->fetchAll();

    }


    // REGISTRAR PRODUCTO

    public function guardar($datos){

        $this->conexion->beginTransaction();

        try{

            $sql = "INSERT INTO Productos (
                        nombre,
                        descripcion,
                        precio_venta,
                        stock,
                        stock_minimo,
                        id_categoria,
                        imagen_url,
                        id_proveedor
                    )

                    VALUES (
                        :nombre,
                        :descripcion,
                        :precio_venta,
                        :stock,
                        10,
                        :id_categoria,
                        :imagen_url,
                        :id_proveedor
                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],
                ":descripcion" => $datos["descripcion"],
                ":precio_venta" => $datos["precio_venta"],
                ":stock" => $datos["stock"],
                ":id_categoria" => $datos["id_categoria"],
                ":imagen_url" => $datos["imagen_url"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);


            $idProducto = $this->conexion->lastInsertId();


            $sql = "INSERT INTO Producto_Proveedor (
                        id_producto,
                        id_proveedor,
                        precio_compra,
                        fecha_actualizacion
                    )

                    VALUES (
                        :id_producto,
                        :id_proveedor,
                        :precio_compra,
                        NOW()
                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_producto" => $idProducto,
                ":id_proveedor" => $datos["id_proveedor"],
                ":precio_compra" => $datos["precio_compra"]

            ]);

            $this->conexion->commit();

            return true;

        }catch(Exception $error){

            $this->conexion->rollBack();

            throw $error;

        }

    }


    // VERIFICAR PRODUCTO DEL PROVEEDOR

    public function verificarProducto($idProducto, $idProveedor){

        $sql = "SELECT id_producto

                FROM Productos

                WHERE id_producto = :id_producto
                AND id_proveedor = :id_proveedor";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_producto" => $idProducto,
            ":id_proveedor" => $idProveedor

        ]);

        return (bool)$consulta->fetchColumn();

    }


    // EDITAR PRODUCTO

    public function editar($datos){

        $this->conexion->beginTransaction();

        try{

            $sql = "SELECT id_producto

                    FROM Productos

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);

            if(!$consulta->fetch()){

                $this->conexion->rollBack();

                return false;

            }


            $sql = "UPDATE Productos SET

                        nombre = :nombre,
                        descripcion = :descripcion,
                        precio_venta = :precio_venta,
                        stock = :stock,
                        id_categoria = :id_categoria,
                        imagen_url = :imagen_url

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],
                ":descripcion" => $datos["descripcion"],
                ":precio_venta" => $datos["precio_venta"],
                ":stock" => $datos["stock"],
                ":id_categoria" => $datos["id_categoria"],
                ":imagen_url" => $datos["imagen_url"],
                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);


            $sql = "SELECT id_producto

                    FROM Producto_Proveedor

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);


            if($consulta->fetch()){

                $sql = "UPDATE Producto_Proveedor SET

                            precio_compra = :precio_compra,
                            fecha_actualizacion = NOW()

                        WHERE id_producto = :id_producto
                        AND id_proveedor = :id_proveedor";

            }else{

                $sql = "INSERT INTO Producto_Proveedor (
                            id_producto,
                            id_proveedor,
                            precio_compra,
                            fecha_actualizacion
                        )

                        VALUES (
                            :id_producto,
                            :id_proveedor,
                            :precio_compra,
                            NOW()
                        )";

            }

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":precio_compra" => $datos["precio_compra"],
                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);

            $this->conexion->commit();

            return true;

        }catch(Exception $error){

            $this->conexion->rollBack();

            throw $error;

        }

    }


    // ELIMINAR PRODUCTO

    public function eliminar($idProducto, $idProveedor = null){

        $this->conexion->beginTransaction();

        try{

            $sql = "SELECT id_producto

                    FROM Productos

                    WHERE id_producto = :id_producto";

            $parametros = [

                ":id_producto" => $idProducto

            ];

            if($idProveedor !== null){

                $sql .= " AND id_proveedor = :id_proveedor";

                $parametros[":id_proveedor"] = $idProveedor;

            }

            $sql .= " FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute($parametros);

            if(!$consulta->fetch()){

                $this->conexion->rollBack();

                return false;

            }


            // VERIFICAR SI TIENE SOLICITUDES RELACIONADAS

            $sql = "SELECT id_detalle_solicitud

                    FROM Detalle_Solicitud

                    WHERE id_producto = :id_producto

                    LIMIT 1";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_producto" => $idProducto

            ]);

            if($consulta->fetch()){

                http_response_code(409);

                throw new Exception(
                    "No se puede eliminar un producto con solicitudes registradas"
                );

            }


            // VERIFICAR SI TIENE VENTAS RELACIONADAS

            $sql = "SELECT id_detalle_venta

                    FROM Detalle_Venta

                    WHERE id_producto = :id_producto

                    LIMIT 1";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_producto" => $idProducto

            ]);

            if($consulta->fetch()){

                http_response_code(409);

                throw new Exception(
                    "No se puede eliminar un producto con ventas registradas"
                );

            }


            // ELIMINAR RELACION CON EL PROVEEDOR

            $sql = "DELETE FROM Producto_Proveedor

                    WHERE id_producto = :id_producto";

            if($idProveedor !== null){

                $sql .= " AND id_proveedor = :id_proveedor";

            }

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute($parametros);


            // ELIMINAR PRODUCTO

            $sql = "DELETE FROM Productos

                    WHERE id_producto = :id_producto";

            if($idProveedor !== null){

                $sql .= " AND id_proveedor = :id_proveedor";

            }

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute($parametros);

            $this->conexion->commit();

            return true;

        }catch(Exception $error){

            $this->conexion->rollBack();

            throw $error;

        }

    }


    // CONSULTAR CATEGORIAS

    public function obtenerCategorias(){

        $sql = "SELECT id_categoria, nombre_categoria

                FROM Categorias

                ORDER BY nombre_categoria";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // VERIFICAR CATEGORIA

    public function verificarCategoria($idCategoria){

        $sql = "SELECT id_categoria

                FROM Categorias

                WHERE id_categoria = :id_categoria";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_categoria" => $idCategoria

        ]);

        return (bool)$consulta->fetchColumn();

    }


    // ACTUALIZAR INVENTARIO DEL ADMINISTRADOR

    public function actualizarStock($datos){

        $sql = "UPDATE Productos SET

                    stock = :stock,
                    stock_minimo = :stock_minimo

                WHERE id_producto = :id_producto";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":stock" => $datos["stock"],
            ":stock_minimo" => $datos["stock_minimo"],
            ":id_producto" => $datos["id_producto"]

        ]);

        if($consulta->rowCount() > 0){

            return true;

        }


        $sql = "SELECT id_producto

                FROM Productos

                WHERE id_producto = :id_producto";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_producto" => $datos["id_producto"]

        ]);

        return (bool)$consulta->fetchColumn();

    }


    // ACTUALIZAR PRECIOS DEL PROVEEDOR

    public function actualizarPrecios($datos){

        $this->conexion->beginTransaction();

        try{

            $sql = "SELECT id_producto

                    FROM Productos

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);

            if(!$consulta->fetch()){

                $this->conexion->rollBack();

                return false;

            }


            // ACTUALIZAR PRECIO DE VENTA

            $sql = "UPDATE Productos

                    SET precio_venta = :precio_venta

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":precio_venta" => $datos["precio_venta"],
                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);


            // VERIFICAR RELACION CON PROVEEDOR

            $sql = "SELECT id_producto

                    FROM Producto_Proveedor

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);


            if($consulta->fetch()){

                $sql = "UPDATE Producto_Proveedor SET

                            precio_compra = :precio_compra,
                            fecha_actualizacion = NOW()

                        WHERE id_producto = :id_producto
                        AND id_proveedor = :id_proveedor";

            }else{

                $sql = "INSERT INTO Producto_Proveedor (
                            id_producto,
                            id_proveedor,
                            precio_compra,
                            fecha_actualizacion
                        )

                        VALUES (
                            :id_producto,
                            :id_proveedor,
                            :precio_compra,
                            NOW()
                        )";

            }

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":precio_compra" => $datos["precio_compra"],
                ":id_producto" => $datos["id_producto"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);

            $this->conexion->commit();

            return true;

        }catch(Exception $error){

            $this->conexion->rollBack();

            throw $error;

        }

    }

}