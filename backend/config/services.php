<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'lawangsewu' => [
        'url' => env('LAWANGSEWU_SSO_URL', 'https://lawangsewu.pa-semarang.go.id'),
        'client_id' => env('LAWANGSEWU_CLIENT_ID'),
        'client_secret' => env('LAWANGSEWU_CLIENT_SECRET'),
        'redirect' => env('LAWANGSEWU_REDIRECT_URI', env('APP_URL', 'https://ppid.pa-semarang.go.id') . '/api/auth/sso/callback'),
    ],

    // Token server-ke-server untuk Pusat Laporan Lawangsewu (hanya agregat, tanpa data pribadi).
    'report_summary' => [
        'token' => env('PPID_REPORT_TOKEN'),
    ],

];
