<?php 
header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('America/Santo_Domingo');

try {
    $carpetaDB=__DIR__. '/../database';
     
    if (!is_dir($carpetaDB)) {
        mkdir($carpetaDB, 0755, true);
    }

 $pdo = new PDO("sqlite:" . $carpetaDB . "/comentarios.db");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $pdo->exec("CREATE TABLE IF NOT EXISTS comentarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        mensaje TEXT NOT NULL,
        fecha TEXT NOT NULL
    )");



$metodo = $_SERVER['REQUEST_METHOD'];

    if ($metodo === 'GET') {
        $stmt = $pdo->query("SELECT id, nombre, mensaje, fecha FROM comentarios ORDER BY id DESC");
        $comentarios = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($comentarios);
        exit;
    }

    if ($metodo === 'POST') {
        $nombre = htmlspecialchars(trim($_POST['nombre'] ?? ''), ENT_QUOTES, 'UTF-8');
        $mensaje = htmlspecialchars(trim($_POST['mensaje'] ?? ''), ENT_QUOTES, 'UTF-8');

        if ($nombre === '' || $mensaje === '') {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Todos los campos son obligatorios.'
            ]);
            exit;
        }

        $fecha = date('d/m/Y h:i A');
        $stmt = $pdo->prepare("INSERT INTO comentarios (nombre, mensaje, fecha) VALUES (?, ?, ?)");
        $stmt->execute([$nombre, $mensaje, $fecha]);

        echo json_encode(['success' => true]);
        exit;
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error de conexión con la base de datos']);
    exit;
}
?>