package com.booknplay.booking_services.controller;

import com.booknplay.booking_services.dto.SlotDto;
import com.booknplay.booking_services.service.SlotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/bookings/slots")
@RequiredArgsConstructor
public class SlotController {
    private final SlotService slotService;

    @Operation(
            summary = "Create slots for a turf (owner only)",
            description = "Generates 60-minute slots for the given turf and date based on the turf's availability window. "
                    + "Enforces that the authenticated user is the owner of the turf",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PreAuthorize("hasRole('OWNER')")
    @PostMapping
    public ResponseEntity<List<SlotDto>> createSlots(@Valid @RequestBody SlotDto dto,
                                                     @AuthenticationPrincipal Jwt principal){
        Long uid = principal.getClaim("uid");
        if (uid == null) {
            throw new IllegalStateException("Token missing uid claim — please log in again");
        }
        return ResponseEntity.ok(slotService.createSlots(dto, uid));
    }

    @Operation(summary = "Get available slots for a turf on a given date")
    @GetMapping
    public ResponseEntity<List<SlotDto>> getSlots(
            @RequestParam Long turfId,
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(slotService.getSlotsByTurfAndDate(turfId, date));
    }
}