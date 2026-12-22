package com.rkenterprises.order;

import com.rkenterprises.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/quotes")
public class QuoteController {
    private final OrderService orderService;
    private final QuotationPdfService pdfService;

    public QuoteController(OrderService orderService, QuotationPdfService pdfService) {
        this.orderService = orderService;
        this.pdfService = pdfService;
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

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPdf(@AuthenticationPrincipal UserPrincipal principal,
                                              @PathVariable UUID id) {
        QuotationPdfService.GeneratedPdf pdf = pdfService.generatePdf(id, principal.getId(), principal.getRole());
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(pdf.filename()).build());
        return ResponseEntity.ok().headers(headers).body(pdf.bytes());
    }

    @GetMapping("/{id}/attachment")
    public ResponseEntity<byte[]> downloadAttachment(@AuthenticationPrincipal UserPrincipal principal,
                                                     @PathVariable UUID id) {
        OrderService.QuoteAttachment file = orderService.loadQuoteAttachment(id, principal.getId(), principal.getRole());
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(file.contentType()));
        headers.setContentDisposition(ContentDisposition.attachment().filename(file.filename()).build());
        return ResponseEntity.ok().headers(headers).body(file.bytes());
    }
}
