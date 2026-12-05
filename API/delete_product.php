
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Content-Type: application/json");

include "database.php";

$id = $_POST['id'];

$stmt = $conn->prepare(
    "DELETE FROM simobile_products WHERE id=?"
);

$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        $arr = ["result" => "success", "message" => "Produk berhasil dihapus"];
    } else {
        $arr = ["result" => "error", "message" => "Produk tidak ditemukan"];
    }
} else {
    $arr = ["result" => "error", "message" => "Gagal menghapus produk"];
}

echo json_encode($arr);

$stmt->close();
$conn->close();
?>
