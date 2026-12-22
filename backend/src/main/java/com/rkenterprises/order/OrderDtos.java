package com.rkenterprises.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class OrderDtos {
    private OrderDtos() {}

    public record OrderItemInput(
            @NotNull UUID variantId,
            @Min(1) @Max(50000) int quantity
    ) {}

    public record CreateOrderRequest(
            @NotEmpty @Valid List<OrderItemInput> items,
            @NotBlank String shippingAddress,
            @Size(max = 160) String companyName,
            @Size(max = 30) String gstNumber,
            @Size(max = 500) String notes
    ) {}

    public record OrderItemDto(
            UUID id,
            UUID productId,
            UUID variantId,
            String productName,
            String variantSku,
            String size,
            String color,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal,
            boolean bulkApplied
    ) {}

    public record PaymentSummaryDto(
            String provider,
            String status,
            String razorpayOrderId,
            String razorpayPaymentId
    ) {}

    public record OrderDto(
            UUID id,
            String orderNumber,
            String customerName,
            String customerEmail,
            String orderType,
            String status,
            BigDecimal subtotalAmount,
            BigDecimal gstAmount,
            BigDecimal totalAmount,
            String companyName,
            String gstNumber,
            String shippingAddress,
            String notes,
            List<OrderItemDto> items,
            PaymentSummaryDto payment,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record UpdateOrderStatusRequest(
            @NotBlank String status
    ) {}

    public record CreateQuoteRequest(
            UUID productId,
            @Size(max = 80) String categorySlug,
            @NotBlank @Size(max = 180) String title,
            @Min(10) @Max(500000) int requestedQty,
            @Size(max = 140) String targetFabric,
            @Size(max = 2000) String customSpecs,
            @Size(max = 40) String targetDeliveryDate
    ) {}

    public record QuoteRespondRequest(
            @NotBlank String status,
            @DecimalMin("0.01") BigDecimal quotedUnitPrice,
            @Size(max = 1000) String adminNotes
    ) {}

    public record QuoteDto(
            UUID id,
            String customerName,
            String customerEmail,
            String companyName,
            UUID productId,
            String productName,
            String categorySlug,
            String title,
            int requestedQty,
            String targetFabric,
            String customSpecs,
            String targetDeliveryDate,
            BigDecimal quotedUnitPrice,
            String adminNotes,
            String attachmentFilename,
            boolean hasAttachment,
            String status,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
