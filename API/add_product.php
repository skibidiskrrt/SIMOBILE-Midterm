
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Content-Type: application/json");

include "database.php";

$name = $_POST['name'];
$category = $_POST['category'];
$purchasePrice = $_POST['purchasePrice'];
$sellingPrice = $_POST['sellingPrice'];
$stock = $_POST['stock'];
$image = $_POST['image'];

$stmt = $conn->prepare(
    "INSERT INTO simobile_products
    (name, category, purchasePrice, sellingPrice, stock, image)
    VALUES (?, ?, ?, ?, ?, ?)"
);

$stmt->bind_param(
    "ssiiis",
    $name,
    $category,
    $purchasePrice,
    $sellingPrice,
    $stock,
    $image
);

if ($stmt->execute()) {
    $arr = ["result" => "success", "message" => "Produk berhasil ditambahkan"];
} else {
    $arr = ["result" => "error", "message" => "Gagal menambahkan produk"];
}

echo json_encode($arr);

$stmt->close();
$conn->close();
?>
