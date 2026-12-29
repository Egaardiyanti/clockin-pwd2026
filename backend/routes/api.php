<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\ClassController;
use App\Http\Controllers\Api\ClassMemberController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\AttendanceSessionController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\ActivityLogController;

// AUTHENTICATION

// Login tidak membutuhkan token
Route::post('/login', [AuthController::class, 'login']);

// Lupa password (khusus dosen dan mahasiswa)
Route::post('/forgot-password', [PasswordResetController::class, 'sendLink'])->middleware('throttle:5,1,forgot');
Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:5,1,reset');

// Semua route berikut membutuhkan autentikasi JWT
Route::middleware(['auth:api', \App\Http\Middleware\TutupSesiKedaluwarsa::class])->group(function () {

    // AUTHENTICATION
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);
    Route::put('/password', [AuthController::class, 'changePassword'])->middleware('throttle:5,1');

    // RBAC ADMIN
    Route::middleware(['role:admin', \App\Http\Middleware\CatatAktivitas::class])->group(function () {

        Route::get('/admin/dashboard', function () {
            return response()->json([
                'success' => true,
                'message' => 'Selamat datang Admin ClockIn!'
            ]);
        });

        // CRUD COURSES
        Route::apiResource('/courses', CourseController::class);

        // CRUD USERS
        Route::apiResource('/users', UserController::class);

        // CRUD LOCATIONS
        Route::apiResource('/locations', LocationController::class);

        // CRUD CLASSES
        Route::apiResource('/classes', ClassController::class);

        // CRUD CLASS MEMBERS
        Route::apiResource('/class-members', ClassMemberController::class);

        // CRUD SCHEDULES
        Route::apiResource('/schedules', ScheduleController::class);

        // CRUD ATTENDANCE SESSIONS
        Route::apiResource('/attendance-sessions', AttendanceSessionController::class);

        // CRUD ATTENDANCE
        Route::apiResource('/attendances', AttendanceController::class);

        // CRUD ACTIVITY LOGS
        Route::apiResource('/activity-logs', ActivityLogController::class);
    });

    // RBAC DOSEN
    Route::middleware('role:dosen')->group(function () {
        Route::get('/dosen/dashboard', [\App\Http\Controllers\Api\DosenDashboardController::class, 'index']);

        Route::prefix('dosen')->group(function () {
            $dosen = \App\Http\Controllers\Api\DosenController::class;
            $sesi = \App\Http\Controllers\Api\DosenSessionController::class;

            Route::get('/schedules', [$dosen, 'schedules']);
            Route::get('/classes', [$dosen, 'classes']);
            Route::get('/classes/{id}', [$dosen, 'classDetail'])->whereNumber('id');
            Route::get('/locations', [$dosen, 'locations']);
            Route::get('/reports/attendance', [$dosen, 'attendanceReport']);

            Route::get('/attendance-sessions', [$sesi, 'index']);
            Route::post('/attendance-sessions', [$sesi, 'store']);
            Route::get('/attendance-sessions/{id}', [$sesi, 'show'])->whereNumber('id');
            Route::patch('/attendance-sessions/{id}/close', [$sesi, 'close'])->whereNumber('id');
            Route::patch('/attendance-sessions/{id}/timer', [$sesi, 'aturWaktu'])->whereNumber('id');
            Route::put('/attendance-sessions/{id}/students/{studentId}', [$sesi, 'koreksi'])->whereNumber(['id', 'studentId']);

            $info = \App\Http\Controllers\Api\DosenInformationController::class;

            Route::get('/announcements', [$info, 'announcements']);
            Route::post('/announcements', [$info, 'storeAnnouncement']);
            Route::put('/announcements/{id}', [$info, 'updateAnnouncement'])->whereNumber('id');
            Route::delete('/announcements/{id}', [$info, 'destroyAnnouncement'])->whereNumber('id');
            Route::get('/materials', [$info, 'materials']);
            Route::post('/materials', [$info, 'storeMaterial']);
            Route::put('/materials/{id}', [$info, 'updateMaterial'])->whereNumber('id');
            Route::get('/agendas', [$info, 'agendas']);
            Route::post('/agendas', [$info, 'storeAgenda']);
            Route::put('/agendas/{id}', [$info, 'updateAgenda'])->whereNumber('id');
            Route::put('/classes/{id}/meeting', [$info, 'updateMeeting'])->whereNumber('id');
        });

        // Membuka sesi presensi
        Route::post(
            '/dosen/attendance-sessions/open',
            [AttendanceSessionController::class, 'open']
        );

        // Menutup sesi presensi
        Route::patch(
            '/dosen/attendance-sessions/{attendanceSession}/close',
            [AttendanceSessionController::class, 'close']
        );
    });

    // RBAC MAHASISWA
    Route::middleware('role:mahasiswa')->group(function () {
        Route::get('/mahasiswa/profile', [\App\Http\Controllers\Api\MahasiswaProfileController::class, 'show']);
        Route::put('/mahasiswa/profile', [\App\Http\Controllers\Api\MahasiswaProfileController::class, 'update']);
        Route::post('/mahasiswa/profile/photo', [\App\Http\Controllers\Api\MahasiswaProfileController::class, 'updatePhoto']);
        Route::put('/mahasiswa/profile/password', [\App\Http\Controllers\Api\MahasiswaProfileController::class, 'updatePassword']);
        Route::get('/mahasiswa/classes', [\App\Http\Controllers\Api\MahasiswaDataController::class, 'classes']);
        Route::get('/mahasiswa/information', [\App\Http\Controllers\Api\MahasiswaDataController::class, 'information']);
        Route::get('/mahasiswa/history', [\App\Http\Controllers\Api\MahasiswaDataController::class, 'history']);
        Route::get('/mahasiswa/dashboard', [\App\Http\Controllers\Api\MahasiswaDashboardController::class, 'index']);
        Route::get(
            '/mahasiswa/attendance-sessions',
            [\App\Http\Controllers\Api\MahasiswaAttendanceController::class, 'index'],
        );
        Route::post(
            '/mahasiswa/attendance-sessions/{attendanceSession}/presensi',
            [\App\Http\Controllers\Api\MahasiswaAttendanceController::class, 'store'],
        )->whereNumber('attendanceSession');
    });
});
