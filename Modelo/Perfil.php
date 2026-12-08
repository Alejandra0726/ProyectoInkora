<?php

require_once __DIR__ . "/../Config/conexion.php";

class Perfil {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();

        $this->conexion = $conexion->conectar();

    }


    // CONSULTAR PERFIL

    public function obtenerPerfil($idUsuario){

        $sql = "SELECT
                    u.id_usuario,
                    u.nombre,
                    u.correo,
                    r.nombre_rol

                FROM Usuarios u

                INNER JOIN Roles r
                    ON u.id_rol = r.id_rol

                WHERE u.id_usuario = :id_usuario
                AND u.id_rol = 1";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_usuario" => $idUsuario

        ]);

        return $consulta->fetch();

    }


    // VERIFICAR CORREO

    public function verificarCorreo($correo, $idUsuario){

        $sql = "SELECT id_usuario

                FROM Usuarios

                WHERE correo = :correo
                AND id_usuario != :id_usuario";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":correo" => $correo,
            ":id_usuario" => $idUsuario

        ]);

        return (bool)$consulta->fetch();

    }


    // EDITAR PERFIL

    public function editar($datos){

        $sql = "UPDATE Usuarios SET

                    nombre = :nombre,
                    correo = :correo

                WHERE id_usuario = :id_usuario
                AND id_rol = 1";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([

            ":nombre" => $datos["nombre"],
            ":correo" => $datos["correo"],
            ":id_usuario" => $datos["id_usuario"]

        ]);

    }


    // OBTENER CONTRASEÑA ACTUAL

    public function obtenerContrasena($idUsuario){

        $sql = "SELECT contrasena_hash

                FROM Usuarios

                WHERE id_usuario = :id_usuario
                AND id_rol = 1";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_usuario" => $idUsuario

        ]);

        return $consulta->fetchColumn();

    }


    // CAMBIAR CONTRASEÑA

    public function cambiarContrasena(
        $idUsuario,
        $nuevaContrasena,
        $hashAnterior
    ){

        $nuevoHash = password_hash(

            $nuevaContrasena,

            PASSWORD_DEFAULT

        );

        $sql = "UPDATE Usuarios

                SET contrasena_hash = :contrasena

                WHERE id_usuario = :id_usuario
                AND id_rol = 1
                AND contrasena_hash = :hashAnterior";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":contrasena" => $nuevoHash,
            ":id_usuario" => $idUsuario,
            ":hashAnterior" => $hashAnterior

        ]);

        return $consulta->rowCount() > 0;

    }

}