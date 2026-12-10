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
                    s.observacion,
                    pr.nombre AS proveedor,
                    u.nombre AS administrador,
                    d.id_detalle_solicitud,
                    d.id_producto,
                    d.cantidad,
                    d.estado AS estado_detalle,
                    p.nombre AS nombre_producto,
                    p.stock,
                    p.stock_minimo

                FROM Solicitud_Reposicion s

                INNER JOIN usuarios pr
                    ON s.id_proveedor = pr.id_usuario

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

        $sql .= " ORDER BY s.fecha DESC,
                           s.id_solicitud DESC,
                           d.id_detalle_solicitud";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute($parametros);

        $filas = $consulta->fetchAll();

        $solicitudes = [];


        // AGRUPAR PRODUCTOS POR SOLICITUD

        foreach($filas as $fila){

            $id = $fila["id_solicitud"];

            if(!isset($solicitudes[$id])){

                $solicitudes[$id] = [

                    "id_solicitud" => $id,
                    "id_proveedor" => $fila["id_proveedor"],
                    "fecha" => $fila["fecha"],
                    "fecha_aprobacion" => $fila["fecha_aprobacion"],
                    "observacion" => $fila["observacion"],
                    "proveedor" => $fila["proveedor"],
                    "administrador" => $fila["administrador"],
                    "cantidad" => 0,
                    "detalles" => []

                ];

            }

            $solicitudes[$id]["detalles"][] = [

                "id_detalle_solicitud" =>
                    $fila["id_detalle_solicitud"],

                "id_producto" => $fila["id_producto"],

                "nombre" => $fila["nombre_producto"],

                "cantidad" => (int)$fila["cantidad"],

                "stock" => (int)$fila["stock"],

                "stock_minimo" => (int)$fila["stock_minimo"],

                "estado" => $fila["estado_detalle"]

            ];

            $solicitudes[$id]["cantidad"] +=
                (int)$fila["cantidad"];

        }


        // CALCULAR ESTADO GENERAL

        foreach($solicitudes as &$solicitud){

            $estados = array_column(
                $solicitud["detalles"],
                "estado"
            );

            if(in_array("pendiente", $estados, true)){

                $solicitud["estado"] = "pendiente";

            }elseif(count(array_unique($estados)) === 1){

                $solicitud["estado"] = $estados[0];

            }else{

                $solicitud["estado"] = "parcial";

            }


            $nombres = [];

            foreach($solicitud["detalles"] as $detalle){

                $nombres[] = $detalle["nombre"] .
                    " (" . $detalle["cantidad"] . ")";

            }

            $solicitud["producto"] = implode(", ", $nombres);

        }

        unset($solicitud);

        return array_values($solicitudes);

    }


    // REGISTRAR SOLICITUD

    public function guardar($datos){

        $this->conexion->beginTransaction();

        try{

            $productos = $datos["productos"];


            // ORDENAR PRODUCTOS

            usort($productos, function($a, $b){

                return $a["id_producto"] <=> $b["id_producto"];

            });


            // VERIFICAR PRODUCTOS Y EXISTENCIAS

            $sql = "SELECT id_producto

                    FROM Productos

                    WHERE id_producto = :id_producto
                    AND id_proveedor = :id_proveedor
                    AND stock <= stock_minimo

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);


            foreach($productos as $producto){

                $consulta->execute([

                    ":id_producto" => $producto["id_producto"],

                    ":id_proveedor" => $datos["id_proveedor"]

                ]);

                if(!$consulta->fetch()){

                    throw new Exception(
                        "Un producto no pertenece a tu catálogo o no necesita reposición",
                        409
                    );

                }

                $consulta->closeCursor();

            }


            // VERIFICAR SOLICITUDES PENDIENTES

            $sql = "SELECT d.id_detalle_solicitud

                    FROM Detalle_Solicitud d

                    INNER JOIN Solicitud_Reposicion s
                        ON d.id_solicitud = s.id_solicitud

                    WHERE d.id_producto = :id_producto
                    AND s.id_proveedor = :id_proveedor
                    AND d.estado = 'pendiente'

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);


            foreach($productos as $producto){

                $consulta->execute([

                    ":id_producto" => $producto["id_producto"],

                    ":id_proveedor" => $datos["id_proveedor"]

                ]);

                if($consulta->fetch()){

                    throw new Exception(
                        "Un producto ya tiene una solicitud pendiente",
                        409
                    );

                }

                $consulta->closeCursor();

            }


            // GUARDAR SOLICITUD GENERAL

            $sql = "INSERT INTO Solicitud_Reposicion (

                        id_proveedor,
                        fecha,
                        observacion

                    ) VALUES (

                        :id_proveedor,
                        NOW(),
                        :observacion

                    )";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_proveedor" => $datos["id_proveedor"],

                ":observacion" => $datos["observacion"]

            ]);


            $idSolicitud = $this->conexion->lastInsertId();


            // GUARDAR DETALLES DE LA SOLICITUD

            $sql = "INSERT INTO Detalle_Solicitud (

                        id_solicitud,
                        id_producto,
                        cantidad,
                        estado

                    ) VALUES (

                        :id_solicitud,
                        :id_producto,
                        :cantidad,
                        'pendiente'

                    )";

            $consulta = $this->conexion->prepare($sql);


            foreach($productos as $producto){

                $consulta->execute([

                    ":id_solicitud" => $idSolicitud,

                    ":id_producto" => $producto["id_producto"],

                    ":cantidad" => $producto["cantidad"]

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


    // APROBAR O RECHAZAR PRODUCTOS

    public function actualizarEstado($datos){

        $this->conexion->beginTransaction();

        try{


            // CONSULTAR PRODUCTOS DE LA SOLICITUD

            $sql = "SELECT id_producto

                    FROM Detalle_Solicitud

                    WHERE id_solicitud = :id_solicitud

                    ORDER BY id_producto";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_solicitud" => $datos["id_solicitud"]

            ]);

            $productos = $consulta->fetchAll();


            if(!$productos){

                throw new Exception(
                    "Solicitud no encontrada",
                    409
                );

            }


            // BLOQUEAR PRODUCTOS

            $sql = "SELECT id_producto

                    FROM Productos

                    WHERE id_producto = :id_producto

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);


            foreach($productos as $producto){

                $consulta->execute([

                    ":id_producto" => $producto["id_producto"]

                ]);

                if(!$consulta->fetch()){

                    throw new Exception(
                        "Producto no encontrado",
                        409
                    );

                }

                $consulta->closeCursor();

            }


            // BLOQUEAR SOLICITUD

            $sql = "SELECT id_solicitud

                    FROM Solicitud_Reposicion

                    WHERE id_solicitud = :id_solicitud

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_solicitud" => $datos["id_solicitud"]

            ]);


            if(!$consulta->fetch()){

                throw new Exception(
                    "Solicitud no encontrada",
                    409
                );

            }

            $consulta->closeCursor();


            // CONSULTAR DETALLES DE LA SOLICITUD

            $sql = "SELECT

                        id_detalle_solicitud,
                        id_producto,
                        cantidad,
                        estado

                    FROM Detalle_Solicitud

                    WHERE id_solicitud = :id_solicitud

                    ORDER BY id_producto

                    FOR UPDATE";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_solicitud" => $datos["id_solicitud"]

            ]);

            $detalles = $consulta->fetchAll();


            $decisiones = array_column(

                $datos["detalles"],

                "estado",

                "id_detalle_solicitud"

            );


            // VERIFICAR QUE TODOS LOS PRODUCTOS TENGAN RESPUESTA

            if(count($detalles) !== count($decisiones)){

                throw new Exception(
                    "Debes responder todos los productos",
                    400
                );

            }


            foreach($detalles as $detalle){

                if($detalle["estado"] !== "pendiente"){

                    throw new Exception(
                        "La solicitud ya fue respondida",
                        409
                    );

                }


                if(!isset(
                    $decisiones[$detalle["id_detalle_solicitud"]]
                )){

                    throw new Exception(
                        "El detalle no pertenece a la solicitud",
                        400
                    );

                }

            }


            // ACTUALIZAR ESTADO DE CADA DETALLE

            $sql = "UPDATE Detalle_Solicitud

                    SET estado = :estado

                    WHERE id_detalle_solicitud = :id_detalle

                    AND estado = 'pendiente'";

            $actualizar = $this->conexion->prepare($sql);


            // AUMENTAR EXISTENCIAS

            $sql = "UPDATE Productos

                    SET stock = stock + :cantidad

                    WHERE id_producto = :id_producto

                    AND stock <= 2147483647 - :limite";

            $stock = $this->conexion->prepare($sql);


            foreach($detalles as $detalle){

                $estado =
                    $decisiones[$detalle["id_detalle_solicitud"]];


                $actualizar->execute([

                    ":estado" => $estado,

                    ":id_detalle" =>
                        $detalle["id_detalle_solicitud"]

                ]);


                if($actualizar->rowCount() !== 1){

                    throw new Exception(
                        "El producto ya fue respondido",
                        409
                    );

                }


                // SUMAR STOCK SOLO SI SE APRUEBA

                if($estado === "aprobado"){

                    $stock->execute([

                        ":cantidad" => $detalle["cantidad"],

                        ":id_producto" => $detalle["id_producto"],

                        ":limite" => $detalle["cantidad"]

                    ]);


                    if($stock->rowCount() !== 1){

                        throw new Exception(
                            "No se pudo actualizar el stock",
                            409
                        );

                    }

                }

            }


            // REGISTRAR ADMINISTRADOR Y FECHA

            $sql = "UPDATE Solicitud_Reposicion

                    SET id_admin_aprobador = :id_admin,

                        fecha_aprobacion = NOW()

                    WHERE id_solicitud = :id_solicitud";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([

                ":id_admin" => $datos["id_admin"],

                ":id_solicitud" => $datos["id_solicitud"]

            ]);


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