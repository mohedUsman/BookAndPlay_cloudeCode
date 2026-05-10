package com.booknplay.booking_services.controller;


import com.booknplay.booking_services.dto.BookingRequestDto;
import com.booknplay.booking_services.dto.BookingResponseDto;
import com.booknplay.booking_services.exception.CustomException;
import com.booknplay.booking_services.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @Operation(summary = "Create a booking (user only)",
            description = "userId is resolved from the JWT — never from the request body.",
            security = @SecurityRequirement(name = "bearerAuth"))
    @PreAuthorize("hasRole('USER')")
    @PostMapping
    public ResponseEntity<BookingResponseDto> createBooking(@Valid @RequestBody BookingRequestDto dto,
                                                            @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.status(201).body(bookingService.createBooking(dto, currentUserId(principal)));
    }

    @Operation(summary = "List my bookings")
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/me")
    public ResponseEntity<List<BookingResponseDto>> myBookings(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(bookingService.getBookingsByUserId(currentUserId(principal)));
    }

    @Operation(summary = "Get booking by ID (owner of booking or admin)")
    @GetMapping("/{bookingId}")
    public ResponseEntity<BookingResponseDto> getBookingById(@PathVariable Long bookingId,
                                                             @AuthenticationPrincipal Jwt principal) {
        BookingResponseDto booking = bookingService.getBookingById(bookingId);
        if (!isAdmin(principal) && !booking.getUserId().equals(currentUserId(principal))) {
            throw new AccessDeniedException("You can only view your own bookings");
        }
        return ResponseEntity.ok(booking);
    }

    @Operation(summary = "Get bookings by user (self or admin)")
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<BookingResponseDto>> getBookingsByUser(@PathVariable Long userId,
                                                                      @AuthenticationPrincipal Jwt principal) {
        if (!isAdmin(principal) && !userId.equals(currentUserId(principal))) {
            throw new AccessDeniedException("You can only list your own bookings");
        }
        return ResponseEntity.ok(bookingService.getBookingsByUserId(userId));
    }

    @Operation(summary = "Get all bookings (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<Page<BookingResponseDto>> getAllBookings(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(bookingService.getAllBookings(pageable));
    }

    @Operation(summary = "Cancel a booking (owner of booking or admin)")
    @PostMapping("/{bookingId}/cancel")
    public ResponseEntity<BookingResponseDto> cancelBooking(@PathVariable Long bookingId,
                                                            @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(bookingService.cancelBooking(bookingId, currentUserId(principal), isAdmin(principal)));
    }

    private boolean isAdmin(Jwt principal) {
        Object roles = principal.getClaim("roles");
        return roles instanceof List<?> list && list.contains("ROLE_ADMIN");
    }

    private Long currentUserId(Jwt principal) {
        Long uid = principal.getClaim("uid");
        if (uid == null) {
            throw new CustomException("Token missing uid claim — please log in again");
        }
        return uid;
    }
}
