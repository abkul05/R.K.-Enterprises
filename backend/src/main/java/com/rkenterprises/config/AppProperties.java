package com.rkenterprises.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        Cors cors,
        Jwt jwt,
        Admin admin,
        Razorpay razorpay,
        Groq groq
) {
    public record Cors(String allowedOrigins) {}
    public record Jwt(String secret, long expirationMs) {}
    public record Admin(String email, String password, String name) {}
    public record Razorpay(String keyId, String keySecret, String webhookSecret) {
        public boolean isConfigured() {
            return keyId != null && !keyId.isBlank() && keySecret != null && !keySecret.isBlank();
        }
    }
    public record Groq(String apiKey, String model, String apiUrl) {
        public boolean isConfigured() {
            return apiKey != null && !apiKey.isBlank();
        }
    }
}
