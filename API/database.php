
<?php
$servername = "localhost";
$username = "hybrid_160923014";
$password = "ubaya";
$dbname = "hybrid_160923014";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>
