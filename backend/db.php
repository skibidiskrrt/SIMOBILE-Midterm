<?php
// Shared by every API file. Upload the whole "backend" folder to the server together.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

// browsers send an OPTIONS "preflight" request before a JSON POST / PUT / DELETE
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

mysqli_report(MYSQLI_REPORT_OFF);
$conn = new mysqli('localhost', 'hybrid_160923014', 'ubaya', 'hybrid_160923014');
if ($conn->connect_errno) {
    send(['result' => 'error', 'message' => 'Database connection failed']);
}
$conn->set_charset('utf8mb4');

function send($data) {
    echo json_encode($data);
    exit;
}
