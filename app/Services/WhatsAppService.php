<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsAppService
{
    /**
     * Send WhatsApp notification message.
     *
     * @param string $phone Target phone number (e.g. 08123456789 / +628123456789 / 628123456789)
     * @param string $message The message text content
     * @return bool
     */
    public static function sendMessage(string $phone, string $message): bool
    {
        $formattedPhone = static::formatPhoneNumber($phone);
        if (empty($formattedPhone)) {
            Log::warning("WhatsAppService: Invalid phone number '{$phone}'");
            return false;
        }

        $gatewayUrl = env('WA_GATEWAY_URL', 'http://127.0.0.1:3000');
        $endpoint = rtrim($gatewayUrl, '/') . '/send-message';

        try {
            $response = Http::timeout(5)->post($endpoint, [
                'number' => $formattedPhone,
                'message' => $message,
            ]);

            if ($response->successful()) {
                Log::info("WhatsApp message sent successfully to {$formattedPhone}");
                return true;
            } else {
                Log::error("WhatsAppService failed to send: " . $response->body());
                return false;
            }
        } catch (\Exception $e) {
            Log::error("WhatsAppService exception: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Format phone number to standard 628xxxx format without + or spaces.
     */
    public static function formatPhoneNumber(string $phone): string
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        if (empty($cleaned)) return '';

        if (str_starts_with($cleaned, '0')) {
            $cleaned = '62' . substr($cleaned, 1);
        } elseif (str_starts_with($cleaned, '8')) {
            $cleaned = '62' . $cleaned;
        }

        return $cleaned;
    }
}
