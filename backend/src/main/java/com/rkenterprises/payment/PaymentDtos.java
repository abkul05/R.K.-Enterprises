package com.rkenterprises.payment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

public final class PaymentDtos {
    private PaymentDtos() {}

    public record PaymentStatusResponse(boolean liveConfigured, String mode) {}

    public record CreateRazorpayOrderRequest(@NotNull UUID orderId) {}

    public record CreateRazorpayOrderResponse(
            UUID orderId,
            String orderNumber,
            String mode,
            String keyId,
            String razorpayOrderId,
            long amountPaise,
            BigDecimal amountInr,
            String currency,
            String businessName
    ) {}

    public record VerifyPaymentRequest(
            @NotNull UUID orderId,
            @NotBlank String razorpayOrderId,
            @NotBlank String razorpayPaymentId,
            @NotBlank String razorpaySignature
    ) {}

    public record VerifyPaymentResponse(
            UUID orderId,
            String orderNumber,
            String orderStatus,
            String paymentStatus,
            String provider,
            String paymentId
    ) {}
}
