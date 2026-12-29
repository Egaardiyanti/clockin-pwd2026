<?php

namespace Tests\Feature;

use Tests\TestCase;

class CorsConfigurationTest extends TestCase
{
    public function test_preflight_allows_the_configured_frontend_origin(): void
    {
        config([
            'cors.paths' => ['api/*'],
            'cors.allowed_origins' => ['https://clockin.example'],
            'cors.allowed_methods' => ['*'],
            'cors.allowed_headers' => ['*'],
            'cors.supports_credentials' => false,
        ]);

        $response = $this->call('OPTIONS', '/api/login', [], [], [], [
            'HTTP_ORIGIN' => 'https://clockin.example',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'authorization,content-type',
        ]);

        $response->assertNoContent();
        $response->assertHeader('Access-Control-Allow-Origin', 'https://clockin.example');
        $this->assertFalse($response->headers->has('Access-Control-Allow-Credentials'));
    }

    public function test_preflight_does_not_allow_an_unconfigured_origin(): void
    {
        config([
            'cors.paths' => ['api/*'],
            'cors.allowed_origins' => ['https://clockin.example'],
            'cors.allowed_methods' => ['*'],
            'cors.allowed_headers' => ['*'],
            'cors.supports_credentials' => false,
        ]);

        $response = $this->call('OPTIONS', '/api/login', [], [], [], [
            'HTTP_ORIGIN' => 'https://untrusted.example',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'authorization,content-type',
        ]);

        $this->assertNotSame(
            'https://untrusted.example',
            $response->headers->get('Access-Control-Allow-Origin'),
        );
    }
}
