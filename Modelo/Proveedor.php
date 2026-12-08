<?php

require_once __DIR__ . "/../Config/conexion.php";

class Proveedor {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();
        $this->conexion = $conexion->conectar();

    }


    // CONSULTAR PROVEEDORES

    public function obtenerProveedores(){

        $sql = "SELECT
                    p.id_proveedor,
                    p.id_usuario,
                    p.nombre,
                    p.nit,
                    p.telefono,
                    p.correo,
                    p.direccion,

                    (SELECT COUNT(*)
                     FROM Productos
                     WHERE id_proveedor = p.id_proveedor
                    ) AS cantidad_productos

                FROM Proveedores p

                ORDER BY p.nombre";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // VERIFICAR CORREO

    public function verificarCorreo($correo, $idUsuario = 0){

        $sql = "SELECT id_usuario
                FROM Usuarios
                WHERE correo = :correo
                AND id_usuario != :id_usuario";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":correo" => $correo,
            ":id_usuario" => $idUsuario

        ]);

        return (bool)$consulta->fetchColumn();

    }


    // VERIFICAR NIT

    public function verificarNit($nit, $idProveedor = 0){

        $sql = "SELECT id_proveedor
                FROM Proveedores
                WHERE nit = :nit
                AND id_proveedor != :id_proveedor";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":nit" => $nit,
            ":id_proveedor" => $idProveedor

        ]);

        return (bool)$consulta->fetchColumn();

    }


    // CONSULTAR UN PROVEEDOR

    public function obtenerProveedor($idProveedor){

        $sql = "SELECT *
                FROM Proveedores
                WHERE id_proveedor = :id_proveedor";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_proveedor" => $idProveedor

        ]);

        return $consulta->fetch();

    }


    // REGISTRAR PROVEEDOR

    public function guardar($datos){

        $this->conexion->beginTransaction();

        try{

            $sql = "INSERT INTO Usuarios (
                        nombre,
                        correo,
                        contrasena_hash,
                        id_rol
                    )

                    VALUES (
                        :nombre,
                        :correo,
                        :contrasena_hash,
                        2
                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],

                ":correo" => $datos["correo"],

                ":contrasena_hash" => password_hash(
                    $datos["contrasena"],
                    PASSWORD_DEFAULT
                )

            ]);

            $idUsuario = $this->conexion->lastInsertId();


            $sql = "INSERT INTO Proveedores (
                        id_usuario,
                        nombre,
                        nit,
                        telefono,
                        correo,
                        direccion
                    )

                    VALUES (
                        :id_usuario,
                        :nombre,
                        :nit,
                        :telefono,
                        :correo,
                        :direccion
                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_usuario" => $idUsuario,
                ":nombre" => $datos["nombre"],
                ":nit" => $datos["nit"],
                ":telefono" => $datos["telefono"],
                ":correo" => $datos["correo"],
                ":direccion" => $datos["direccion"]

            ]);

            $idProveedor = $this->conexion->lastInsertId();


            $sql = "UPDATE Usuarios
                    SET id_proveedor = :id_proveedor
                    WHERE id_usuario = :id_usuario";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $idProveedor,
                ":id_usuario" => $idUsuario

            ]);

            $this->conexion->commit();

            return true;

        }catch(Throwable $error){

            $this->conexion->rollBack();

            throw $error;

        }

    }


    // EDITAR PROVEEDOR

    public function editar($datos){

        $this->conexion->beginTransaction();

        try{

            $proveedor = $this->obtenerProveedor(
                $datos["id_proveedor"]
            );

            if(!$proveedor){

                $this->conexion->rollBack();

                return false;

            }


            $sql = "UPDATE Proveedores SET

                        nombre = :nombre,
                        nit = :nit,
                        telefono = :telefono,
                        correo = :correo,
                        direccion = :direccion

                    WHERE id_proveedor = :id_proveedor";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],
                ":nit" => $datos["nit"],
                ":telefono" => $datos["telefono"],
                ":correo" => $datos["correo"],
                ":direccion" => $datos["direccion"],
                ":id_proveedor" => $datos["id_proveedor"]

            ]);


            $sql = "UPDATE Usuarios SET

                        nombre = :nombre,
                        correo = :correo

                    WHERE id_usuario = :id_usuario
                    AND id_rol = 2";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],
                ":correo" => $datos["correo"],
                ":id_usuario" => $proveedor["id_usuario"]

            ]);

            $this->conexion->commit();

            return true;

        }catch(Throwable $error){

            $this->conexion->rollBack();

            throw $error;

        }

    }


    // VERIFICAR REGISTROS ASOCIADOS

    public function tieneRegistros($idProveedor){

        $sql = "SELECT

                    (SELECT COUNT(*)
                     FROM Productos
                     WHERE id_proveedor = :idProducto)

                    +

                    (SELECT COUNT(*)
                     FROM Solicitud_Reposicion
                     WHERE id_proveedor = :idSolicitud)

                    +

                    (SELECT COUNT(*)
                     FROM Producto_Proveedor
                     WHERE id_proveedor = :idRelacion)

                    AS total";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":idProducto" => $idProveedor,
            ":idSolicitud" => $idProveedor,
            ":idRelacion" => $idProveedor

        ]);

        return (int)$consulta->fetchColumn() > 0;

    }


    // ELIMINAR PROVEEDOR

    public function eliminar($idProveedor){

        $this->conexion->beginTransaction();

        try{

            $sql = "SELECT id_proveedor, id_usuario
                    FROM Proveedores
                    WHERE id_proveedor = :id_proveedor
                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $idProveedor

            ]);

            $proveedor = $consulta->fetch();

            if(!$proveedor){

                $this->conexion->rollBack();

                return false;

            }


            if($this->tieneRegistros($idProveedor)){

                http_response_code(409);

                throw new Exception(
                    "No se puede eliminar el proveedor porque tiene productos o solicitudes asociados"
                );

            }


            $sql = "UPDATE Usuarios
                    SET id_proveedor = NULL
                    WHERE id_usuario = :id_usuario
                    AND id_rol = 2";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_usuario" => $proveedor["id_usuario"]

            ]);


            $sql = "DELETE FROM Proveedores
                    WHERE id_proveedor = :id_proveedor";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $idProveedor

            ]);


            $sql = "DELETE FROM Usuarios
                    WHERE id_usuario = :id_usuario
                    AND id_rol = 2";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_usuario" => $proveedor["id_usuario"]

            ]);


            if($consulta->rowCount() === 0){

                $this->conexion->rollBack();

                return false;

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

}