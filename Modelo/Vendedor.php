<?php

require_once __DIR__ . "/../Config/conexion.php";

class Vendedor {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();
        $this->conexion = $conexion->conectar();

    }


    // CONSULTAR VENDEDORES

    public function obtenerVendedores(){

        $sql = "SELECT
                    u.id_usuario,
                    u.nombre,
                    u.correo,
                    r.nombre_rol

                FROM Usuarios u

                INNER JOIN Roles r
                    ON u.id_rol = r.id_rol

                WHERE u.id_rol = 3

                ORDER BY u.nombre";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // VERIFICAR CORREO

    public function verificarCorreo($correo, $idUsuario = null){

        $sql = "SELECT id_usuario
                FROM Usuarios
                WHERE correo = :correo";

        $parametros = [

            ":correo" => $correo

        ];

        if($idUsuario !== null){

            $sql .= " AND id_usuario != :id_usuario";

            $parametros[":id_usuario"] = $idUsuario;

        }

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute($parametros);

        return (bool)$consulta->fetch();

    }


    // REGISTRAR VENDEDOR

    public function guardar($datos){

        $contrasena = password_hash(

            $datos["contrasena"],

            PASSWORD_DEFAULT

        );

        $sql = "INSERT INTO Usuarios (
                    nombre,
                    correo,
                    contrasena_hash,
                    id_rol
                )

                VALUES (
                    :nombre,
                    :correo,
                    :contrasena,
                    3
                )";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([

            ":nombre" => $datos["nombre"],
            ":correo" => $datos["correo"],
            ":contrasena" => $contrasena

        ]);

    }


    // VERIFICAR VENDEDOR

    public function verificarVendedor($idUsuario){

        $sql = "SELECT id_usuario
                FROM Usuarios

                WHERE id_usuario = :id_usuario
                AND id_rol = 3";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_usuario" => $idUsuario

        ]);

        return (bool)$consulta->fetch();

    }


    // EDITAR VENDEDOR

    public function editar($datos){

        if(!$this->verificarVendedor($datos["id_usuario"])){

            return false;

        }

        $sql = "UPDATE Usuarios SET

                    nombre = :nombre,
                    correo = :correo

                WHERE id_usuario = :id_usuario
                AND id_rol = 3";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([

            ":nombre" => $datos["nombre"],
            ":correo" => $datos["correo"],
            ":id_usuario" => $datos["id_usuario"]

        ]);

    }


    // ELIMINAR VENDEDOR

    public function eliminar($idUsuario){

        $sql = "DELETE FROM Usuarios

                WHERE id_usuario = :id_usuario
                AND id_rol = 3";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_usuario" => $idUsuario

        ]);

        return $consulta->rowCount() > 0;

    }

}