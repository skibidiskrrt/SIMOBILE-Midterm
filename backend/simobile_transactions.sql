-- Run in phpMyAdmin > database hybrid_160923014 > SQL tab.
-- Product names and prices are copied into the items table on purpose (history must not change when a product is edited or deleted).
CREATE TABLE simobile_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(30) NOT NULL DEFAULT '',
    total INT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE simobile_transaction_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    product_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    price INT NOT NULL,
    qty INT NOT NULL,
    subtotal INT NOT NULL,
    FOREIGN KEY (transaction_id) REFERENCES simobile_transactions(id) ON DELETE CASCADE
) ENGINE=InnoDB;
