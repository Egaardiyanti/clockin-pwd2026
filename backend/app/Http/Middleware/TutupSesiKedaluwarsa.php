<?php

namespace App\Http\Middleware;

use App\Models\AttendanceSession;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// Tidak butuh cron: sesi yang lewat batas waktu ditutup sebelum request diproses
class TutupSesiKedaluwarsa
{
    public function handle(Request $request, Closure $next): Response
    {
        AttendanceSession::tutupYangKedaluwarsa();

        return $next($request);
    }
}
