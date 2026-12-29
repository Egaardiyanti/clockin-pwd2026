<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ResetPassword::toMailUsing(function ($user, string $token) {
            $url = rtrim(config('app.frontend_url'), '/').'/reset-password?'.http_build_query([
                'token' => $token,
                'email' => $user->email,
            ]);

            return (new MailMessage)
                ->subject('Reset Password ClockIn')
                ->greeting('Halo, '.$user->nama)
                ->line('Kami menerima permintaan reset password untuk akun ClockIn Anda.')
                ->action('Buat Password Baru', $url)
                ->line('Tautan ini berlaku selama '.config('auth.passwords.users.expire').' menit.')
                ->line('Abaikan email ini jika Anda tidak memintanya.')
                ->salutation('Salam, Tim ClockIn');
        });
    }
}
