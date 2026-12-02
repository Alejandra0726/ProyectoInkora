<?php

require_once __DIR__ . "/../Config/conexion.php";

class Usuario {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();

        $this->conexion = $conexion->conectar();
    }

    public function buscarCorreo($correo){

        $sql = "SELECT
                    u.id_usuario,
                    u.nombre,
                    u.correo,
                    u.contrasena_hash,
                    u.id_rol,
                    r.nombre_rol
                FROM Usuarios u
                INNER JOIN Roles r
                ON u.id_rol = r.id_rol
                WHERE u.correo = :correo";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ":correo" => $correo
        ]);

        return $consulta->fetch();
    }

    public function guardar($datos){

        try {

            $this->conexion->beginTransaction();

            $contrasena = password_hash(
                $datos["contrasena"],
                PASSWORD_DEFAULT
            );

            $sql = "INSERT INTO Usuarios
                    (nombre, correo, contrasena_hash, id_rol)
                    VALUES
                    (:nombre, :correo, :contrasena, 4)";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([
                ":nombre" => $datos["nombre"],
                ":correo" => $datos["correo"],
                ":contrasena" => $contrasena
            ]);

            $idUsuario = $this->conexion->lastInsertId();

            $sql = "INSERT INTO Clientes
                    (id_usuario, nombre, apellido,
                     documento, tipo_documento, telefono,
                     correo, direccion, fecha_nacimiento)
                    VALUES
                    (:id_usuario, :nombre, :apellido,
                     :documento, :tipo_documento, :telefono,
                     :correo, :direccion, :fecha_nacimiento)";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([
                ":id_usuario" => $idUsuario,
                ":nombre" => $datos["nombre"],
                ":apellido" => $datos["apellido"],
                ":documento" => $datos["documento"],
                ":tipo_documento" => $datos["tipo_documento"],
                ":telefono" => $datos["telefono"],
                ":correo" => $datos["correo"],
                ":direccion" => $datos["direccion"],
                ":fecha_nacimiento" => $datos["fecha_nacimiento"]
            ]);

            $this->conexion->commit();

            return true;

        } catch (Exception $error){

            if ($this->conexion->inTransaction()) {

                $this->conexion->rollBack();

            }

            throw $error;
        }
    }

    public function obtenerRoles(){

        $sql = "SELECT id_rol, nombre_rol FROM Roles";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();
    }
}