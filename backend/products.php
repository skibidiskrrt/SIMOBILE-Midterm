<?php
// Only GET is here (needed by the cart / IndexedDB cache). Yaya adds POST, PUT and DELETE.
require 'db.php';

$result = $conn->query('SELECT id, name, category, purchasePrice, sellingPrice, stock, image FROM simobile_products ORDER BY id');
if (!$result) {
    send(['result' => 'error', 'message' => 'Failed to read products']);
}

$products = [];
while ($row = $result->fetch_assoc()) {
    $products[] = [
        'id' => (int)$row['id'],
        'name' => $row['name'],
        'category' => $row['category'],
        'purchasePrice' => (int)$row['purchasePrice'],
        'sellingPrice' => (int)$row['sellingPrice'],
        'stock' => (int)$row['stock'],
        'image' => $row['image'] ?? ''
    ];
}
send($products);
