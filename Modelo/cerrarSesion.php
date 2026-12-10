<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

if($_SERVER["REQUEST_METHOD"] !== "POST"){

    http_response_code(405);

    echo json_encode([

        "success" => false,

        "mensaje" => "Método no permitido"
    ]);

    exit;
}

$_SESSION = [];

if(ini_get("session.use_cookies")){

    $parametros = session_get_cookie_params();

    setcookie(

        session_name(),

        "",

        time() - 42000,

        $parametros["path"],

        $parametros["domain"],

        $parametros["secure"],

        $parametros["httponly"]
    );
}

session_destroy();

echo json_encode([

    "success" => true,

    "mensaje" => "Sesión cerrada correctamente"
]);