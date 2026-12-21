package com.rkenterprises.order;

import com.rkenterprises.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quotes")
public class QuoteController {
    private final OrderService orderService;

    public QuoteController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDtos.QuoteDto create(@AuthenticationPrincipal UserPrincipal principal,
                                     @Valid @RequestBody OrderDtos.CreateQuoteRequest request) {
        return orderService.createQuote(principal.getId(), request);
    }

    @GetMapping("/my")
    public List<OrderDtos.QuoteDto> myQuotes(@AuthenticationPrincipal UserPrincipal principal) {
        return orderService.listMyQuotes(principal.getId());
    }
}
