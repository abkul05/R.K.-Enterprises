package com.rkenterprises.payment;

import com.rkenterprises.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final RazorpayService razorpayService;

    public PaymentController(RazorpayService razorpayService) {
        this.razorpayService = razorpayService;
    }

    @GetMapping("/status")
    public PaymentDtos.PaymentStatusResponse status() {
        return razorpayService.getStatus();
    }

    @PostMapping("/razorpay/create-order")
    public PaymentDtos.CreateRazorpayOrderResponse createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PaymentDtos.CreateRazorpayOrderRequest request) {
        return razorpayService.createPaymentOrder(request.orderId(), principal.getId(), principal.getRole());
    }

    @PostMapping("/razorpay/verify")
    public PaymentDtos.VerifyPaymentResponse verify(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PaymentDtos.VerifyPaymentRequest request) {
        return razorpayService.verifyPayment(request, principal.getId(), principal.getRole());
    }

    @PostMapping("/webhook")
    public Map<String, String> webhook(@RequestBody String payload,
                                       @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        razorpayService.handleWebhook(payload, signature);
        return Map.of("status", "ok");
    }
}
