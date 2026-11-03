<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\InformationRequestController;
use App\Http\Controllers\ObjectionController;
use App\Http\Controllers\ReportSummaryController;
use App\Http\Controllers\SsoController;
use App\Http\Controllers\UploadController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::get('/auth/sso/redirect', [SsoController::class, 'redirect']);
Route::get('/auth/sso/callback', [SsoController::class, 'callback']);

Route::get('/requests/track', [InformationRequestController::class, 'track'])->middleware('throttle:tracking');
Route::post('/requests', [InformationRequestController::class, 'store'])->middleware('throttle:requests');
Route::post('/objections', [ObjectionController::class, 'store'])->middleware('throttle:requests');
Route::post('/documents', [UploadController::class, 'store'])->middleware('throttle:uploads');

// Server-ke-server: ringkasan agregat untuk Pusat Laporan Lawangsewu (bearer PPID_REPORT_TOKEN).
Route::get('/integrations/report-summary', ReportSummaryController::class)->middleware('throttle:30,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Admin Portal Endpoints (/a3n)
    Route::get('/a3n/requests', [InformationRequestController::class, 'index']);
    Route::get('/a3n/requests/{informationRequest}/document', [InformationRequestController::class, 'downloadDocument']);
    Route::patch('/a3n/requests/{informationRequest}', [InformationRequestController::class, 'update']);
    Route::delete('/a3n/requests/{informationRequest}', [InformationRequestController::class, 'destroy']);

    Route::get('/a3n/objections', [ObjectionController::class, 'index']);
    Route::patch('/a3n/objections/{objection}', [ObjectionController::class, 'update']);
    Route::delete('/a3n/objections/{objection}', [ObjectionController::class, 'destroy']);

    Route::get('/a3n/users', [UserController::class, 'index']);
    Route::post('/a3n/users', [UserController::class, 'store']);
    Route::patch('/a3n/users/{user}', [UserController::class, 'update']);
    Route::delete('/a3n/users/{user}', [UserController::class, 'destroy']);

    // Backward-compatibility aliases (/admin)
    Route::get('/admin/requests', [InformationRequestController::class, 'index']);
    Route::get('/admin/requests/{informationRequest}/document', [InformationRequestController::class, 'downloadDocument']);
    Route::patch('/admin/requests/{informationRequest}', [InformationRequestController::class, 'update']);
    Route::delete('/admin/requests/{informationRequest}', [InformationRequestController::class, 'destroy']);
    Route::get('/admin/objections', [ObjectionController::class, 'index']);
    Route::patch('/admin/objections/{objection}', [ObjectionController::class, 'update']);
    Route::delete('/admin/objections/{objection}', [ObjectionController::class, 'destroy']);
    Route::get('/admin/users', [UserController::class, 'index']);
    Route::post('/admin/users', [UserController::class, 'store']);
    Route::patch('/admin/users/{user}', [UserController::class, 'update']);
    Route::delete('/admin/users/{user}', [UserController::class, 'destroy']);
});