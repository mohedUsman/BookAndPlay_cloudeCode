package com.booknplay.notification_services.controller;

import com.booknplay.notification_services.dto.BookingSuccessNotificationRequest;
import com.booknplay.notification_services.dto.NotificationResponse;
import com.booknplay.notification_services.dto.PaymentSuccessNotificationRequest;
import com.booknplay.notification_services.service.NotificationService;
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
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @Operation(summary = "Trigger booking success notification (user only)")
    @PreAuthorize("hasRole('USER')")
    @PostMapping("/booking-success")
    public ResponseEntity<NotificationResponse> bookingSuccess(@Valid @RequestBody BookingSuccessNotificationRequest request,
                                                               @AuthenticationPrincipal Jwt principal){
        return ResponseEntity.status(201).body(notificationService.notifyBookingSuccess(request, principal.getSubject()));
    }

    @Operation(summary = "Trigger payment success notification (user only)")
    @PreAuthorize("hasRole('USER')")
    @PostMapping("/payment-success")
    public ResponseEntity<NotificationResponse> paymentSuccess(@Valid @RequestBody PaymentSuccessNotificationRequest request,
                                                               @AuthenticationPrincipal Jwt principal){
        return ResponseEntity.status(201).body(notificationService.notifyPaymentSuccess(request, principal.getSubject()));
    }

    @Operation(summary = "List my notifications (user only)")
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/me")
    public ResponseEntity<List<NotificationResponse>> my(@AuthenticationPrincipal Jwt principal){
        return ResponseEntity.ok(notificationService.getMyNotifications(principal.getSubject()));
    }

    @Operation(summary = "List owner notifications (owner or admin)")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    @GetMapping("/owner")
    public ResponseEntity<List<NotificationResponse>> owner(@AuthenticationPrincipal Jwt principal){
        return ResponseEntity.ok(notificationService.getOwnerNotifications(principal.getSubject()));
    }

    @Operation(summary = "List all notifications (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<NotificationResponse>> all(@AuthenticationPrincipal Jwt principal){
        return ResponseEntity.ok(notificationService.getAllNotifications(principal.getSubject()));
    }
}
