<?php

require_once __DIR__ . "/../Config/conexion.php";
require_once __DIR__ . "/Usuario.php";

class Cliente {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();

        $this->conexion = $conexion->conectar();
    }


    // CONSULTAR PERFIL

    public function obtenerPerfil($idUsuario){

        $sql = "SELECT
                    u.id_usuario AS id_cliente,
                    u.nombre,
                    u.apellido,
                    u.documento,
                    u.telefono,
                    u.correo,
                    u.direccion,
                    u.fecha_nacimiento,
                    u.tipo_documento

                FROM usuarios u

                WHERE u.id_usuario = :id_usuario
                AND u.id_rol = 4";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ":id_usuario" => $idUsuario
        ]);

        return $consulta->fetch();
    }


    // CONSULTAR HISTORIAL DE COMPRAS

    public function obtenerCompras($idCliente){

        $sql = "SELECT
                    v.id_venta,
                    v.fecha,
                    v.total,
                    m.nombre_metodo,

                    (
                        SELECT MAX(f.numero_factura)
                        FROM facturas f
                        WHERE f.id_venta = v.id_venta
                    ) AS numero_factura,

                    (
                        SELECT SUM(d.cantidad)
                        FROM detalle_venta d
                        WHERE d.id_venta = v.id_venta
                    ) AS unidades

                FROM ventas v

                INNER JOIN metodos_pago m
                    ON v.id_metodo = m.id_metodo

                WHERE v.id_cliente = :id_cliente

                ORDER BY v.id_venta DESC";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ":id_cliente" => $idCliente
        ]);

        return $consulta->fetchAll();
    }


    // CONSULTAR DETALLE DE COMPRA

    public function obtenerDetalle($idCliente, $idVenta){

        $sql = "SELECT
                    v.id_venta,
                    v.fecha,
                    v.total,
                    m.nombre_metodo,

                    (
                        SELECT MAX(f.numero_factura)
                        FROM facturas f
                        WHERE f.id_venta = v.id_venta
                    ) AS numero_factura

                FROM ventas v

                INNER JOIN metodos_pago m
                    ON v.id_metodo = m.id_metodo

                WHERE v.id_venta = :id_venta
                AND v.id_cliente = :id_cliente";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":id_venta" => $idVenta,

            ":id_cliente" => $idCliente

        ]);

        $venta = $consulta->fetch();

        if(!$venta){

            throw new Exception(
                "Compra no encontrada",
                404
            );
        }


        $sql = "SELECT

                    p.nombre,
                    d.cantidad,
                    d.precio_unitario,
                    d.subtotal

                FROM detalle_venta d

                INNER JOIN productos p
                    ON d.id_producto = p.id_producto

                WHERE d.id_venta = :id_venta";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ":id_venta" => $idVenta
        ]);

        return [

            "venta" => $venta,

            "productos" => $consulta->fetchAll()

        ];
    }


    // EDITAR PERFIL

    public function editarPerfil($idUsuario, $datos){

        $this->conexion->beginTransaction();

        try{


            // VERIFICAR QUE EXISTA EL CLIENTE

            $sql = "SELECT correo

                    FROM usuarios

                    WHERE id_usuario = :id_usuario
                    AND id_rol = 4

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([
                ":id_usuario" => $idUsuario
            ]);

            $perfil = $consulta->fetch();

            if(!$perfil){

                throw new Exception(
                    "Cliente no encontrado",
                    404
                );
            }


            // VERIFICAR CORREO DUPLICADO

            $sql = "SELECT id_usuario

                    FROM usuarios

                    WHERE correo = :correo

                    AND id_usuario != :id_usuario";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":correo" => $datos["correo"],

                ":id_usuario" => $idUsuario

            ]);

            if($consulta->fetch()){

                throw new Exception(
                    "El correo ya está registrado",
                    409
                );
            }


            // ACTUALIZAR INFORMACION EN USUARIOS

            $sql = "UPDATE usuarios SET

                        nombre = :nombre,

                        apellido = :apellido,

                        correo = :correo,

                        telefono = :telefono,

                        direccion = :direccion

                    WHERE id_usuario = :id_usuario

                    AND id_rol = 4";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":nombre" => $datos["nombre"],

                ":apellido" => $datos["apellido"],

                ":correo" => $datos["correo"],

                ":telefono" => $datos["telefono"],

                ":direccion" => $datos["direccion"],

                ":id_usuario" => $idUsuario

            ]);


            // INVALIDAR TOKENS SI CAMBIA EL CORREO

            if($perfil["correo"] !== $datos["correo"]){

                $sql = "DELETE FROM passwordresettokens

                        WHERE id_usuario = :id_usuario";

                $consulta = $this->conexion->prepare($sql);

                $consulta->execute([

                    ":id_usuario" => $idUsuario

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


    // CAMBIAR CONTRASEÑA

    public function cambiarContrasena($idUsuario, $datos){

        $sql = "SELECT contrasena_hash

                FROM usuarios

                WHERE id_usuario = :id_usuario
                AND id_rol = 4";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ":id_usuario" => $idUsuario
        ]);

        $hash = $consulta->fetchColumn();

        $usuario = new Usuario();


        // VERIFICAR CONTRASEÑA ACTUAL

        if(!$hash || !$usuario->verificarContrasena(

            $datos["actual"],

            $hash

        )){

            throw new Exception(
                "La contraseña actual es incorrecta",
                400
            );
        }


        // GENERAR NUEVA CONTRASEÑA

        $nuevoHash = password_hash(

            $datos["nueva"],

            PASSWORD_DEFAULT

        );


        // ACTUALIZAR CONTRASEÑA

        $sql = "UPDATE usuarios

                SET contrasena_hash = :contrasena

                WHERE id_usuario = :id_usuario

                AND id_rol = 4

                AND contrasena_hash = :hashAnterior";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":contrasena" => $nuevoHash,

            ":id_usuario" => $idUsuario,

            ":hashAnterior" => $hash

        ]);

        return $consulta->rowCount() > 0;
    }
}