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

                FROM usuarios u

                INNER JOIN roles r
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

        $contrasena = password_hash(
            $datos["contrasena"],
            PASSWORD_DEFAULT
        );

        $sql = "INSERT INTO usuarios (

                    nombre,
                    apellido,
                    correo,
                    contrasena_hash,
                    id_rol,
                    documento,
                    tipo_documento,
                    telefono,
                    direccion,
                    fecha_nacimiento

                ) VALUES (

                    :nombre,
                    :apellido,
                    :correo,
                    :contrasena,
                    4,
                    :documento,
                    :tipo_documento,
                    :telefono,
                    :direccion,
                    :fecha_nacimiento

                )";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([

            ":nombre" => $datos["nombre"],

            ":apellido" => $datos["apellido"],

            ":correo" => $datos["correo"],

            ":contrasena" => $contrasena,

            ":documento" => $datos["documento"],

            ":tipo_documento" => $datos["tipo_documento"],

            ":telefono" => $datos["telefono"],

            ":direccion" => $datos["direccion"],

            ":fecha_nacimiento" => $datos["fecha_nacimiento"]

        ]);

    }


    // CONSULTAR ROLES

    public function obtenerRoles(){

        $sql = "SELECT
                    id_rol,
                    nombre_rol

                FROM roles";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // CONSULTAR CLIENTES REGISTRADOS

    public function obtenerClientes(){

        $sql = "SELECT

                    u.id_usuario,
                    u.id_usuario AS id_cliente,
                    u.nombre,
                    u.apellido,
                    u.tipo_documento,
                    u.documento,
                    u.correo,
                    u.telefono,
                    u.direccion,
                    u.fecha_nacimiento,
                    r.nombre_rol

                FROM usuarios u

                INNER JOIN roles r
                    ON u.id_rol = r.id_rol

                WHERE u.id_rol = 4

                ORDER BY u.nombre, u.apellido";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute();

        return $consulta->fetchAll();

    }


    // CONSULTAR CLIENTE POR ID

    public function obtenerClientePorId($idUsuario){

        $sql = "SELECT

                    id_usuario AS id_cliente,
                    id_usuario,
                    nombre,
                    apellido,
                    documento,
                    tipo_documento,
                    telefono,
                    correo,
                    direccion,
                    fecha_nacimiento

                FROM usuarios

                WHERE id_usuario = :id_usuario

                AND id_rol = 4";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ":id_usuario" => $idUsuario
        ]);

        return $consulta->fetch();

    }


    // EDITAR CLIENTE

    public function editarCliente($datos){

        try{

            $this->conexion->beginTransaction();


            // VERIFICAR QUE EXISTA EL CLIENTE

            $sql = "SELECT

                        id_usuario,
                        correo

                    FROM usuarios

                    WHERE id_usuario = :id_usuario

                    AND id_rol = 4

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([
                ":id_usuario" => $datos["id_usuario"]
            ]);

            $cliente = $consulta->fetch();

            if(!$cliente){

                $this->conexion->rollBack();

                return false;

            }


            // VERIFICAR DOCUMENTO DUPLICADO

            $sql = "SELECT id_usuario

                    FROM usuarios

                    WHERE documento = :documento

                    AND id_usuario <> :id_usuario

                    LIMIT 1";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":documento" => $datos["documento"],

                ":id_usuario" => $datos["id_usuario"]

            ]);

            if($consulta->fetch()){

                throw new DomainException(
                    "El documento ya pertenece a otro usuario"
                );

            }


            // ACTUALIZAR INFORMACION DEL CLIENTE

            $sql = "UPDATE usuarios

                    SET

                        nombre = :nombre,
                        apellido = :apellido,
                        documento = :documento,
                        tipo_documento = :tipo_documento,
                        telefono = :telefono,
                        correo = :correo,
                        direccion = :direccion,
                        fecha_nacimiento = :fecha_nacimiento

                    WHERE id_usuario = :id_usuario

                    AND id_rol = 4";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],

                ":apellido" => $datos["apellido"],

                ":documento" => $datos["documento"],

                ":tipo_documento" => $datos["tipo_documento"],

                ":telefono" => $datos["telefono"],

                ":correo" => $datos["correo"],

                ":direccion" => $datos["direccion"],

                ":fecha_nacimiento" => $datos["fecha_nacimiento"],

                ":id_usuario" => $datos["id_usuario"]

            ]);


            // INVALIDAR TOKENS SI CAMBIA EL CORREO

            if($cliente["correo"] !== $datos["correo"]){

                $sql = "DELETE FROM passwordresettokens

                        WHERE id_usuario = :id_usuario";

                $consulta = $this->conexion->prepare($sql);

                $consulta->execute([

                    ":id_usuario" => $datos["id_usuario"]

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


    // ELIMINAR CLIENTE

    public function eliminarCliente($idUsuario){

        try{

            $this->conexion->beginTransaction();


            // VERIFICAR QUE SEA UN CLIENTE

            $sql = "SELECT id_usuario

                    FROM usuarios

                    WHERE id_usuario = :id_usuario

                    AND id_rol = 4

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_usuario" => $idUsuario

            ]);

            $cliente = $consulta->fetch();

            if(!$cliente){

                $this->conexion->rollBack();

                return false;

            }


            // VERIFICAR VENTAS REGISTRADAS

            $sql = "SELECT id_venta

                    FROM ventas

                    WHERE id_cliente = :id_cliente
                    OR id_usuario = :id_usuario

                    LIMIT 1

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_cliente" => $idUsuario,

                ":id_usuario" => $idUsuario

            ]);

            if($consulta->fetch()){

                throw new DomainException(

                    "No se puede eliminar este cliente porque " .
                    "tiene ventas o compras registradas. " .
                    "Se debe conservar su historial comercial."

                );

            }


            // VERIFICAR MOVIMIENTOS DE DINERO

            $sql = "SELECT id_movimiento

                    FROM movimientos_dinero

                    WHERE id_usuario = :id_usuario

                    LIMIT 1

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_usuario" => $idUsuario

            ]);

            if($consulta->fetch()){

                throw new DomainException(

                    "No se puede eliminar este usuario porque " .
                    "tiene movimientos de dinero asociados."

                );

            }


            // ELIMINAR DETALLES DE CARRITOS

            $sql = "DELETE dc

                    FROM detalle_carrito dc

                    INNER JOIN carrito c
                        ON dc.id_carrito = c.id_carrito

                    WHERE c.id_cliente = :id_cliente";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_cliente" => $idUsuario

            ]);


            // ELIMINAR CARRITOS DEL CLIENTE

            $sql = "DELETE FROM carrito

                    WHERE id_cliente = :id_cliente";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_cliente" => $idUsuario

            ]);


            // ELIMINAR TOKENS DE RECUPERACION

            $sql = "DELETE FROM passwordresettokens

                    WHERE id_usuario = :id_usuario";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_usuario" => $idUsuario

            ]);


            // ELIMINAR CUENTA DEL CLIENTE

            $sql = "DELETE FROM usuarios

                    WHERE id_usuario = :id_usuario

                    AND id_rol = 4";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_usuario" => $idUsuario

            ]);

            if($consulta->rowCount() !== 1){

                throw new Exception(

                    "No fue posible eliminar la cuenta"

                );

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


    // VERIFICAR CONTRASEÑA

    public function verificarContrasena($contrasena, $hash){

        // VERIFICAR CONTRASEÑAS GENERADAS EN PHP

        if(password_verify($contrasena, $hash)){

            return true;

        }


        // INTERPRETAR HASH GENERADO EN ASP.NET

        $datos = base64_decode($hash, true);

        if($datos === false || strlen($datos) < 45){

            return false;

        }


        // VERIFICAR ASP.NET IDENTITY V3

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

        $sql = "UPDATE usuarios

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