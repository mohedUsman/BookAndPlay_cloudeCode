package com.booknplay.notification_services.controller;

import com.booknplay.notification_services.dto.BookingSuccessNotificationRequest;
import com.booknplay.notification_services.dto.NotificationResponse;
import com.booknplay.notification_services.dto.PaymentSuccessNotificationRequest;
import com.booknplay.notification_services.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@SecurityRequirement(name = "BearerAuth")
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @Operation(summary = "Trigger booking success notification (user only)")
    @PreAuthorize("hasRole('USER')")
    @PostMapping("/booking-success")
    public ResponseEntity<NotificationResponse> bookingSuccess(@Valid @RequestBody BookingSuccessNotificationRequest request){
        return ResponseEntity.status(201).body(notificationService.notifyBookingSuccess(request));
    }

    @Operation(summary = "Trigger payment success notification (user only)")
    @PreAuthorize("hasRole('USER')")
    @PostMapping("/payment-success")
    public ResponseEntity<NotificationResponse> paymentSuccess(@Valid @RequestBody PaymentSuccessNotificationRequest request){
        return ResponseEntity.status(201).body(notificationService.notifyPaymentSuccess(request));
    }

    @Operation(summary = "List my notifications (paginated)")
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/me")
    public ResponseEntity<Page<NotificationResponse>> my(@AuthenticationPrincipal Jwt principal,
                                                         @PageableDefault(size = 20) Pageable pageable){
        return ResponseEntity.ok(notificationService.getMyNotifications(uid(principal), pageable));
    }

    @Operation(summary = "Count unread notifications for the current user")
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/me/unread-count")
    public ResponseEntity<Map<String, Long>> unreadCount(@AuthenticationPrincipal Jwt principal){
        return ResponseEntity.ok(Map.of("unread", notificationService.countUnread(uid(principal))));
    }

    @Operation(summary = "Mark a notification as read")
    @PreAuthorize("hasRole('USER')")
    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markRead(@PathVariable Long id,
                                                         @AuthenticationPrincipal Jwt principal){
        return ResponseEntity.ok(notificationService.markRead(id, uid(principal)));
    }

    @Operation(summary = "List owner notifications (owner or admin)")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    @GetMapping("/owner")
    public ResponseEntity<Page<NotificationResponse>> owner(@AuthenticationPrincipal Jwt principal,
                                                            @PageableDefault(size = 20) Pageable pageable){
        return ResponseEntity.ok(notificationService.getOwnerNotifications(uid(principal), pageable));
    }

    @Operation(summary = "List all notifications (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<Page<NotificationResponse>> all(@PageableDefault(size = 20) Pageable pageable){
        return ResponseEntity.ok(notificationService.getAllNotifications(pageable));
    }

    private static Long uid(Jwt principal) {
        Long uid = principal.getClaim("uid");
        if (uid == null) {
            throw new IllegalStateException("Token missing uid claim — please log in again");
        }
        return uid;
    }
}
