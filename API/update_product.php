
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Content-Type: application/json");

include "database.php";

$id = $_POST['id'];
$name = $_POST['name'];
$category = $_POST['category'];
$purchasePrice = $_POST['purchasePrice'];
$sellingPrice = $_POST['sellingPrice'];
$stock = $_POST['stock'];
$image = $_POST['image'];

$stmt = $conn->prepare(
    "UPDATE simobile_products
    SET name=?, category=?, purchasePrice=?,
    sellingPrice=?, stock=?, image=?
    WHERE id=?"
);

$stmt->bind_param(
    "ssiiisi",
    $name,
    $category,
    $purchasePrice,
    $sellingPrice,
    $stock,
    $image,
    $id
);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        $arr = ["result" => "success", "message" => "Produk berhasil diubah"];
    } else {
        $arr = ["result" => "error", "message" => "Produk tidak ditemukan atau tidak ada perubahan"];
    }
} else {
    $arr = ["result" => "error", "message" => "Gagal mengubah produk"];
}

echo json_encode($arr);

$stmt->close();
$conn->close();
?>
