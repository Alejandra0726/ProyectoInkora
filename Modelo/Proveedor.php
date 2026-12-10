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
                    u.id_usuario AS id_proveedor,
                    u.id_usuario,
                    u.nombre,
                    u.nit,
                    u.telefono,
                    u.correo,
                    u.direccion,

                    (SELECT COUNT(*)
                     FROM productos p
                     WHERE p.id_proveedor = u.id_usuario
                    ) AS cantidad_productos

                FROM usuarios u

                WHERE u.id_rol = 2

                ORDER BY u.nombre";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // VERIFICAR CORREO

    public function verificarCorreo($correo, $idUsuario = 0){

        $sql = "SELECT id_usuario

                FROM usuarios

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

        $sql = "SELECT id_usuario

                FROM usuarios

                WHERE nit = :nit

                AND id_usuario != :id_proveedor";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":nit" => $nit,

            ":id_proveedor" => $idProveedor

        ]);

        return (bool)$consulta->fetchColumn();

    }


    // CONSULTAR UN PROVEEDOR

    public function obtenerProveedor($idProveedor){

        $sql = "SELECT

                    id_usuario AS id_proveedor,
                    id_usuario,
                    nombre,
                    nit,
                    telefono,
                    correo,
                    direccion

                FROM usuarios

                WHERE id_usuario = :id_proveedor

                AND id_rol = 2";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_proveedor" => $idProveedor

        ]);

        return $consulta->fetch();

    }


    // REGISTRAR PROVEEDOR

    public function guardar($datos){

        $sql = "INSERT INTO usuarios (

                    nombre,
                    correo,
                    contrasena_hash,
                    id_rol,
                    nit,
                    telefono,
                    direccion

                ) VALUES (

                    :nombre,
                    :correo,
                    :contrasena_hash,
                    2,
                    :nit,
                    :telefono,
                    :direccion

                )";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([

            ":nombre" => $datos["nombre"],

            ":correo" => $datos["correo"],

            ":contrasena_hash" => password_hash(

                $datos["contrasena"],

                PASSWORD_DEFAULT

            ),

            ":nit" => $datos["nit"],

            ":telefono" => $datos["telefono"],

            ":direccion" => $datos["direccion"]

        ]);

    }


    // EDITAR PROVEEDOR

    public function editar($datos){

        $this->conexion->beginTransaction();

        try{


            // VERIFICAR QUE EXISTA EL PROVEEDOR

            $sql = "SELECT correo

                    FROM usuarios

                    WHERE id_usuario = :id_proveedor

                    AND id_rol = 2

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $datos["id_proveedor"]

            ]);

            $proveedor = $consulta->fetch();


            if(!$proveedor){

                $this->conexion->rollBack();

                return false;

            }


            // ACTUALIZAR INFORMACION

            $sql = "UPDATE usuarios SET

                        nombre = :nombre,

                        nit = :nit,

                        telefono = :telefono,

                        correo = :correo,

                        direccion = :direccion

                    WHERE id_usuario = :id_proveedor

                    AND id_rol = 2";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],

                ":nit" => $datos["nit"],

                ":telefono" => $datos["telefono"],

                ":correo" => $datos["correo"],

                ":direccion" => $datos["direccion"],

                ":id_proveedor" => $datos["id_proveedor"]

            ]);


            // INVALIDAR TOKENS SI CAMBIA EL CORREO

            if($proveedor["correo"] !== $datos["correo"]){

                $sql = "DELETE FROM passwordresettokens

                        WHERE id_usuario = :id_usuario";

                $consulta = $this->conexion->prepare($sql);

                $consulta->execute([

                    ":id_usuario" => $datos["id_proveedor"]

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


    // VERIFICAR REGISTROS ASOCIADOS

    public function tieneRegistros($idProveedor){

        $sql = "SELECT

                    (SELECT COUNT(*)
                     FROM productos
                     WHERE id_proveedor = :idProducto)

                    +

                    (SELECT COUNT(*)
                     FROM solicitud_reposicion
                     WHERE id_proveedor = :idSolicitud)

                    +

                    (SELECT COUNT(*)
                     FROM producto_proveedor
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


            // VERIFICAR QUE EXISTA EL PROVEEDOR

            $sql = "SELECT id_usuario

                    FROM usuarios

                    WHERE id_usuario = :id_proveedor

                    AND id_rol = 2

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $idProveedor

            ]);


            if(!$consulta->fetch()){

                $this->conexion->rollBack();

                return false;

            }


            // VERIFICAR PRODUCTOS Y SOLICITUDES ASOCIADAS

            if($this->tieneRegistros($idProveedor)){

                http_response_code(409);

                throw new Exception(

                    "No se puede eliminar el proveedor porque tiene productos o solicitudes asociados"

                );

            }


            // ELIMINAR CUENTA DEL PROVEEDOR

            $sql = "DELETE FROM usuarios

                    WHERE id_usuario = :id_proveedor

                    AND id_rol = 2";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $idProveedor

            ]);


            if($consulta->rowCount() !== 1){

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