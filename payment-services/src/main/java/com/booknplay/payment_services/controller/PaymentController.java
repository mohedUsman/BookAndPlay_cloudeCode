package com.booknplay.payment_services.controller;


import com.booknplay.payment_services.dto.PaymentRequestDto;
import com.booknplay.payment_services.dto.PaymentResponseDto;
import com.booknplay.payment_services.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@SecurityRequirement(name = "BearerAuth")
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @Operation(summary = "Initiate payment for a booking (user only)")
    @PreAuthorize("hasRole('USER')")
    @PostMapping
    public ResponseEntity<PaymentResponseDto> pay(@Valid @RequestBody PaymentRequestDto request,
                                                  @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.status(201).body(paymentService.initiatePayment(request, principal.getSubject()));
    }

    @Operation(summary = "Get payment by ID (payer, turf owner, or admin — enforced in service)")
    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentResponseDto> get(@PathVariable Long paymentId,
                                                  @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.getPaymentById(paymentId, principal.getSubject()));
    }

    @Operation(summary = "List my payments (user)")
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/me")
    public ResponseEntity<List<PaymentResponseDto>> my(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.getMyPayments(principal.getSubject()));
    }

    @Operation(summary = "List owner payments (owner or admin)")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    @GetMapping("/owner")
    public ResponseEntity<List<PaymentResponseDto>> owner(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.getOwnerPayments(principal.getSubject()));
    }

    @Operation(summary = "List all payments (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<PaymentResponseDto>> all(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.getAllPayments(principal.getSubject()));
    }
}