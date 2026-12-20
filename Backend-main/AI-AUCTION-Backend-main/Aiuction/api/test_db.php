<?php
require "../config.php";
if ($conn) {
    echo json_encode(["status"=>"success","message"=>"DB connected"]);
} else {
    echo json_encode(["status"=>"error","message"=>"DB failed"]);
}
