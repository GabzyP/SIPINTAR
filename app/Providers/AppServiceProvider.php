<?php

namespace App\Providers;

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
        $host = request()->getHost();
        $isLocalhost = in_array($host, ['127.0.0.1', 'localhost', '::1']) || str_ends_with($host, '.test');

        if (!$isLocalhost && ((isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') || str_starts_with(config('app.url'), 'https://'))) {
            \Illuminate\Support\Facades\URL::forceScheme('https');
        }
    }
}
