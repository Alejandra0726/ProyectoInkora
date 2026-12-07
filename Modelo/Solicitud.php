<?php

require_once __DIR__ . "/../Config/conexion.php";

class Solicitud {

    private $conexion;

    public function __construct(){

        $conexion = new Conexion();

        $this->conexion = $conexion->conectar();

    }


    // CONSULTAR SOLICITUDES

    public function obtenerSolicitudes($idProveedor = null){

        $sql = "SELECT
                    s.id_solicitud,
                    s.id_proveedor,
                    s.fecha,
                    s.fecha_aprobacion,
                    s.estado,
                    s.observacion,
                    pr.nombre AS proveedor,
                    u.nombre AS administrador,

                    GROUP_CONCAT(
                        CONCAT(p.nombre, ' (', d.cantidad, ')')
                        SEPARATOR ', '
                    ) AS producto,

                    SUM(d.cantidad) AS cantidad

                FROM Solicitud_Reposicion s

                INNER JOIN Proveedores pr
                    ON s.id_proveedor = pr.id_proveedor

                INNER JOIN Detalle_Solicitud d
                    ON s.id_solicitud = d.id_solicitud

                INNER JOIN Productos p
                    ON d.id_producto = p.id_producto

                LEFT JOIN Usuarios u
                    ON s.id_admin_aprobador = u.id_usuario";

        $parametros = [];

        if($idProveedor !== null){

            $sql .= " WHERE s.id_proveedor = :id_proveedor";

            $parametros[":id_proveedor"] = $idProveedor;

        }

        $sql .= " GROUP BY
                    s.id_solicitud,
                    s.id_proveedor,
                    s.fecha,
                    s.fecha_aprobacion,
                    s.estado,
                    s.observacion,
                    pr.nombre,
                    u.nombre

                  ORDER BY s.fecha DESC";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute($parametros);

        return $consulta->fetchAll();

    }


    // REGISTRAR SOLICITUD

    public function guardar($datos){

        $this->conexion->beginTransaction();

        try{

            // Verificar el producto y sus existencias

            $sql = "SELECT id_producto
                    FROM Productos

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor
                    AND stock <= stock_minimo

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


            // Verificar solicitudes pendientes del producto

            $sql = "SELECT s.id_solicitud

                    FROM Solicitud_Reposicion s

                    INNER JOIN Detalle_Solicitud d
                        ON s.id_solicitud = d.id_solicitud

                    WHERE s.id_proveedor = :id_proveedor
                    AND d.id_producto = :id_producto
                    AND s.estado = 'pendiente'";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $datos["id_proveedor"],
                ":id_producto" => $datos["id_producto"]

            ]);

            if($consulta->fetch()){

                $this->conexion->rollBack();

                return false;

            }


            // Guardar encabezado de la solicitud

            $sql = "INSERT INTO Solicitud_Reposicion (
                        id_proveedor,
                        fecha,
                        estado,
                        observacion
                    )

                    VALUES (
                        :id_proveedor,
                        NOW(),
                        'pendiente',
                        :observacion
                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $datos["id_proveedor"],
                ":observacion" => $datos["observacion"]

            ]);


            $idSolicitud = $this->conexion->lastInsertId();


            // Guardar detalle de la solicitud

            $sql = "INSERT INTO Detalle_Solicitud (
                        id_solicitud,
                        id_producto,
                        cantidad
                    )

                    VALUES (
                        :id_solicitud,
                        :id_producto,
                        :cantidad
                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_solicitud" => $idSolicitud,
                ":id_producto" => $datos["id_producto"],
                ":cantidad" => $datos["cantidad"]

            ]);

            $this->conexion->commit();

            return true;

        }catch(Exception $error){

            $this->conexion->rollBack();

            throw $error;

        }

    }


    // APROBAR O RECHAZAR SOLICITUD

    public function actualizarEstado($datos){

        $sql = "UPDATE Solicitud_Reposicion SET

                    estado = :estado,
                    id_admin_aprobador = :id_admin,
                    fecha_aprobacion = NOW()

                WHERE id_solicitud = :id_solicitud
                AND estado = 'pendiente'";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([

            ":estado" => $datos["estado"],
            ":id_admin" => $datos["id_admin"],
            ":id_solicitud" => $datos["id_solicitud"]

        ]);

        return $consulta->rowCount() > 0;

    }

}