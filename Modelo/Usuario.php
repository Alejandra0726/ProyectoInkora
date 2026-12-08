<?php

require_once __DIR__ . "/../Config/conexion.php";

class Usuario {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();

        $this->conexion = $conexion->conectar();

    }


    // BUSCAR USUARIO POR CORREO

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


    // REGISTRAR CLIENTE

    public function guardar($datos){

        try{

            $this->conexion->beginTransaction();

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
                        4
                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],
                ":correo" => $datos["correo"],
                ":contrasena" => $contrasena

            ]);


            $idUsuario = $this->conexion->lastInsertId();


            $sql = "INSERT INTO Clientes (
                        id_usuario,
                        nombre,
                        apellido,
                        documento,
                        tipo_documento,
                        telefono,
                        correo,
                        direccion,
                        fecha_nacimiento
                    )

                    VALUES (
                        :id_usuario,
                        :nombre,
                        :apellido,
                        :documento,
                        :tipo_documento,
                        :telefono,
                        :correo,
                        :direccion,
                        :fecha_nacimiento
                    )";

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

        }catch(Exception $error){

            if($this->conexion->inTransaction()){

                $this->conexion->rollBack();

            }

            throw $error;

        }

    }


    // CONSULTAR ROLES

    public function obtenerRoles(){

        $sql = "SELECT id_rol, nombre_rol
                FROM Roles";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // CONSULTAR CLIENTES REGISTRADOS

    public function obtenerClientes(){

        $sql = "SELECT
                    u.id_usuario,
                    c.id_cliente,
                    c.nombre,
                    c.apellido,
                    c.tipo_documento,
                    c.documento,
                    u.correo,
                    c.telefono,
                    c.direccion,
                    c.fecha_nacimiento,
                    r.nombre_rol

                FROM Usuarios u

                INNER JOIN Clientes c
                    ON u.id_usuario = c.id_usuario

                INNER JOIN Roles r
                    ON u.id_rol = r.id_rol

                WHERE u.id_rol = 4

                ORDER BY c.nombre, c.apellido";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // VERIFICAR CONTRASEÑA

    public function verificarContrasena($contrasena, $hash){

        // Verificar contraseñas generadas en PHP

        if(password_verify($contrasena, $hash)){

            return true;

        }


        // Interpretar hash generado en ASP.NET

        $datos = base64_decode($hash, true);

        if($datos === false || strlen($datos) < 45){

            return false;

        }


        // Verificar ASP.NET Identity V3

        if(ord($datos[0]) !== 1){

            return false;

        }


        $prf = unpack(

            "N",

            substr($datos, 1, 4)

        )[1];


        $iteraciones = unpack(

            "N",

            substr($datos, 5, 4)

        )[1];


        $longitudSalt = unpack(

            "N",

            substr($datos, 9, 4)

        )[1];


        if($iteraciones < 1 ||
           $iteraciones > 1000000 ||
           $longitudSalt < 16 ||
           $longitudSalt > strlen($datos) - 29){

            return false;

        }


        $algoritmos = [

            0 => "sha1",
            1 => "sha256",
            2 => "sha512"

        ];


        if(!isset($algoritmos[$prf])){

            return false;

        }


        $salt = substr(

            $datos,

            13,

            $longitudSalt

        );


        $claveOriginal = substr(

            $datos,

            13 + $longitudSalt

        );


        $claveCalculada = hash_pbkdf2(

            $algoritmos[$prf],

            $contrasena,

            $salt,

            $iteraciones,

            strlen($claveOriginal),

            true

        );


        return hash_equals(

            $claveOriginal,

            $claveCalculada

        );

    }


    // ACTUALIZAR CONTRASEÑA

    public function actualizarContrasena(
        $idUsuario,
        $contrasena,
        $hashAnterior
    ){

        $nuevoHash = password_hash(

            $contrasena,

            PASSWORD_DEFAULT

        );


        $sql = "UPDATE Usuarios

                SET contrasena_hash = :nuevoHash

                WHERE id_usuario = :idUsuario
                AND contrasena_hash = :hashAnterior";


        $consulta = $this->conexion->prepare($sql);


        return $consulta->execute([

            ":nuevoHash" => $nuevoHash,

            ":idUsuario" => $idUsuario,

            ":hashAnterior" => $hashAnterior

        ]);

    }

}