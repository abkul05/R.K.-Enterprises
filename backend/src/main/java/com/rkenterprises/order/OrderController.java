package com.rkenterprises.order;

import com.rkenterprises.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDtos.OrderDto create(@AuthenticationPrincipal UserPrincipal principal,
                                     @Valid @RequestBody OrderDtos.CreateOrderRequest request) {
        return orderService.createOrder(principal.getId(), request);
    }

    @GetMapping("/my")
    public List<OrderDtos.OrderDto> myOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return orderService.listMyOrders(principal.getId());
    }

    @GetMapping("/{id}")
    public OrderDtos.OrderDto getOrder(@AuthenticationPrincipal UserPrincipal principal,
                                       @PathVariable UUID id) {
        return orderService.getOrder(id, principal.getId(), principal.getRole());
    }
}
