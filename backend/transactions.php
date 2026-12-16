<?php
// GET  transactions.php          -> all transactions (nested JSON), newest first
// GET  transactions.php?id=3     -> one transaction
// POST transactions.php          -> create a transaction and reduce the product stock
//      form fields: customer_name, customer_phone, items (JSON text: [{"productId":1,"qty":2}])
//      reply: {"result":"success","transaction":{...}} or {"result":"error","message":"..."}
require 'db.php';

// builds the nested structure: transaction { customer {..}, items [ {..} ] }
function loadTransactions($conn, $id = null) {
    $sql = 'SELECT id, transaction_date, customer_name, customer_phone, total FROM simobile_transactions';
    if ($id !== null) {
        $sql .= ' WHERE id = ' . (int)$id;
    }
    $sql .= ' ORDER BY id DESC';

    $result = $conn->query($sql);
    $transactions = [];
    $index = [];
    while ($row = $result->fetch_assoc()) {
        $index[(int)$row['id']] = count($transactions);
        $transactions[] = [
            'id' => (int)$row['id'],
            'date' => date('c', strtotime($row['transaction_date'])),
            'total' => (int)$row['total'],
            'customer' => [
                'name' => $row['customer_name'],
                'phone' => $row['customer_phone']
            ],
            'items' => []
        ];
    }

    if (count($transactions) > 0) {
        $ids = implode(',', array_keys($index));
        $items = $conn->query("SELECT transaction_id, product_id, name, price, qty, subtotal FROM simobile_transaction_items WHERE transaction_id IN ($ids) ORDER BY id");
        while ($row = $items->fetch_assoc()) {
            $transactions[$index[(int)$row['transaction_id']]]['items'][] = [
                'productId' => (int)$row['product_id'],
                'name' => $row['name'],
                'price' => (int)$row['price'],
                'qty' => (int)$row['qty'],
                'subtotal' => (int)$row['subtotal']
            ];
        }
    }
    return $transactions;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $found = loadTransactions($conn, $_GET['id']);
        if (count($found) === 0) {
            send(['result' => 'error', 'message' => 'Transaction not found']);
        }
        send($found[0]);
    }
    send(loadTransactions($conn));
}

if ($method === 'POST') {
    $name = trim($_POST['customer_name'] ?? '');
    $phone = trim($_POST['customer_phone'] ?? '');
    $items = json_decode($_POST['items'] ?? '[]', true);

    if ($name === '' || !is_array($items) || count($items) === 0) {
        send(['result' => 'error', 'message' => 'Customer name and at least one item are required']);
    }

    $conn->begin_transaction();
    $total = 0;
    $lines = [];

    foreach ($items as $item) {
        $productId = (int)($item['productId'] ?? 0);
        $qty = (int)($item['qty'] ?? 0);
        if ($productId <= 0 || $qty <= 0) {
            $conn->rollback();
            send(['result' => 'error', 'message' => 'Invalid item']);
        }

        // lock the product row so two cashiers cannot sell the same last stock
        $stmt = $conn->prepare('SELECT name, sellingPrice, stock FROM simobile_products WHERE id = ? FOR UPDATE');
        $stmt->bind_param('i', $productId);
        $stmt->execute();
        $product = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$product) {
            $conn->rollback();
            send(['result' => 'error', 'message' => "Product #$productId no longer exists"]);
        }
        if ((int)$product['stock'] < $qty) {
            $conn->rollback();
            send(['result' => 'error', 'message' => 'Not enough stock for ' . $product['name']]);
        }

        $price = (int)$product['sellingPrice'];
        $subtotal = $price * $qty;
        $total += $subtotal;
        $lines[] = [$productId, $product['name'], $price, $qty, $subtotal];

        $stmt = $conn->prepare('UPDATE simobile_products SET stock = stock - ? WHERE id = ?');
        $stmt->bind_param('ii', $qty, $productId);
        $stmt->execute();
        $stmt->close();
    }

    $stmt = $conn->prepare('INSERT INTO simobile_transactions (customer_name, customer_phone, total) VALUES (?, ?, ?)');
    $stmt->bind_param('ssi', $name, $phone, $total);
    if (!$stmt->execute()) {
        $conn->rollback();
        send(['result' => 'error', 'message' => 'Failed to save the transaction']);
    }
    $transactionId = $stmt->insert_id;
    $stmt->close();

    $stmt = $conn->prepare('INSERT INTO simobile_transaction_items (transaction_id, product_id, name, price, qty, subtotal) VALUES (?, ?, ?, ?, ?, ?)');
    foreach ($lines as $line) {
        $stmt->bind_param('iisiii', $transactionId, $line[0], $line[1], $line[2], $line[3], $line[4]);
        if (!$stmt->execute()) {
            $conn->rollback();
            send(['result' => 'error', 'message' => 'Failed to save the transaction items']);
        }
    }
    $stmt->close();

    $conn->commit();
    send(['result' => 'success', 'transaction' => loadTransactions($conn, $transactionId)[0]]);
}

send(['result' => 'error', 'message' => 'Method not allowed']);
