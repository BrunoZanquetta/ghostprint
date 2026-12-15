<?php
// Copy this file to config.php and fill in the values from Hostinger hPanel > Databases.
// config.php is blocked from web access by api/.htaccess.
return [
    'db_host' => 'localhost',
    'db_name' => 'u000000000_ghostprint',
    'db_user' => 'u000000000_gpuser',
    'db_pass' => 'CHANGE_ME',

    // Long random secret. Generate with:  php -r "echo bin2hex(random_bytes(32));"
    // Changing it later invalidates every stored fingerprint.
    'pepper'  => 'CHANGE_ME_TO_64_RANDOM_HEX_CHARS',

    // Requests per IP per minute.
    'rate_limit' => 20,
];
