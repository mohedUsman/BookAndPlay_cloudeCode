package com.booknplay.booking_services.controller;


import com.booknplay.booking_services.client.UserClient;
import com.booknplay.booking_services.dto.BookingRequestDto;
import com.booknplay.booking_services.dto.BookingResponseDto;
import com.booknplay.booking_services.dto.UserDto;
import com.booknplay.booking_services.exception.CustomException;
import com.booknplay.booking_services.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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
    private final UserClient userClient;

    @Operation(summary = "Create a booking (user only)",
            description = "userId is resolved from the JWT subject — never from the request body.",
            security = @SecurityRequirement(name = "bearerAuth"))
    @PreAuthorize("hasRole('USER')")
    @PostMapping
    public ResponseEntity<BookingResponseDto> createBooking(@Valid @RequestBody BookingRequestDto dto,
                                                            @AuthenticationPrincipal Jwt principal) {
        UserDto user = userClient.getUserByEmail(principal.getSubject());
        BookingResponseDto response = bookingService.createBooking(dto, user.getId());
        return ResponseEntity.status(201).body(response);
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
    public ResponseEntity<List<BookingResponseDto>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    private boolean isAdmin(Jwt principal) {
        Object roles = principal.getClaim("roles");
        return roles instanceof List<?> list && list.contains("ROLE_ADMIN");
    }

    private Long currentUserId(Jwt principal) {
        UserDto user = userClient.getUserByEmail(principal.getSubject());
        if (user == null || user.getId() == null) {
            throw new CustomException("Could not resolve current user");
        }
        return user.getId();
    }
}
