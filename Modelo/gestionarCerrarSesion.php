<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

try{

    if($_SERVER["REQUEST_METHOD"] !== "POST"){

        http_response_code(405);

        throw new Exception("Método no permitido");
    }

    if(($_SERVER["HTTP_X_REQUESTED_WITH"] ?? "") !== "XMLHttpRequest"){

        http_response_code(403);

        throw new Exception("Solicitud no permitida");
    }

    $_SESSION = [];

    if(ini_get("session.use_cookies")){

        $parametros = session_get_cookie_params();

        setcookie(
            session_name(),
            "",
            time() - 3600,
            $parametros["path"],
            $parametros["domain"],
            $parametros["secure"],
            $parametros["httponly"]
        );
    }

    if(!session_destroy()){

        http_response_code(500);

        throw new Exception("No se pudo cerrar la sesión");
    }

    echo json_encode([

        "success" => true,
        "mensaje" => "Sesión cerrada correctamente"

    ]);

}catch(Exception $error){

    echo json_encode([

        "success" => false,
        "mensaje" => $error->getMessage()

    ]);
}
