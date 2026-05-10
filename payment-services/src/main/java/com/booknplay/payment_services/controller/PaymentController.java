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
        return ResponseEntity.status(201).body(paymentService.initiatePayment(request, uid(principal)));
    }

    @Operation(summary = "Get payment by ID (payer, turf owner, or admin)")
    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentResponseDto> get(@PathVariable Long paymentId,
                                                  @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.getPaymentById(paymentId, uid(principal),
                hasRole(principal, "ROLE_ADMIN"), hasRole(principal, "ROLE_OWNER")));
    }

    @Operation(summary = "Refund a payment (payer or admin)")
    @PostMapping("/{paymentId}/refund")
    public ResponseEntity<PaymentResponseDto> refund(@PathVariable Long paymentId,
                                                     @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.refund(paymentId, uid(principal), hasRole(principal, "ROLE_ADMIN")));
    }

    @Operation(summary = "List my payments (user)")
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/me")
    public ResponseEntity<List<PaymentResponseDto>> my(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.getMyPayments(uid(principal)));
    }

    @Operation(summary = "List owner payments (owner or admin)")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    @GetMapping("/owner")
    public ResponseEntity<List<PaymentResponseDto>> owner(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(paymentService.getOwnerPayments(uid(principal)));
    }

    @Operation(summary = "List all payments (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<PaymentResponseDto>> all() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    private static Long uid(Jwt principal) {
        Long uid = principal.getClaim("uid");
        if (uid == null) {
            throw new IllegalStateException("Token missing uid claim — please log in again");
        }
        return uid;
    }

    private static boolean hasRole(Jwt principal, String role) {
        Object roles = principal.getClaim("roles");
        return roles instanceof List<?> list && list.contains(role);
    }
}