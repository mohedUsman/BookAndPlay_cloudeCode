package com.booknplay.turf_service.controller;

import com.booknplay.turf_service.dto.TurfRequestDto;
import com.booknplay.turf_service.dto.TurfResponseDto;
import com.booknplay.turf_service.service.TurfService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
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
@RequestMapping("/api/turfs")
@RequiredArgsConstructor
public class TurfController {

    private final TurfService turfService;

    @Operation(summary = "Create a new turf (owner only)",
            description = "Creates a turf owned by the authenticated user. Requires ROLE_OWNER.")
    @ApiResponse(responseCode = "200", description = "Turf created",
            content = @Content(schema = @Schema(implementation = TurfResponseDto.class)))
    @PreAuthorize("hasRole('OWNER')")
    @PostMapping
    public ResponseEntity<TurfResponseDto> addTurf(@Valid @RequestBody TurfRequestDto dto,
                                                   @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(turfService.addTurf(dto, principal.getSubject()));
    }

    @Operation(summary = "Get turf by ID",
            description = "Fetches a turf by its ID. Any authenticated user may access.")
    @GetMapping("/{id}")
    public ResponseEntity<TurfResponseDto> getTurf(@PathVariable Long id) {
        return ResponseEntity.ok(turfService.getTurfById(id));
    }

    @Operation(summary = "Update my turf (owner only)",
            description = "Owner identity is taken from the JWT; service layer enforces ownership.")
    @PreAuthorize("hasRole('OWNER')")
    @PutMapping("/{turfId}")
    public ResponseEntity<TurfResponseDto> updateTurf(@PathVariable Long turfId,
                                                      @Valid @RequestBody TurfRequestDto dto,
                                                      @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(turfService.updateTurfById(turfId, dto, principal.getSubject()));
    }

    @Operation(summary = "Delete my turf (owner only)",
            description = "Owner identity is taken from the JWT; service layer enforces ownership.")
    @PreAuthorize("hasRole('OWNER')")
    @DeleteMapping("/{turfId}")
    public ResponseEntity<Void> deleteTurf(@PathVariable Long turfId,
                                           @AuthenticationPrincipal Jwt principal) {
        turfService.deleteTurfById(turfId, principal.getSubject());
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "List all turfs (any authenticated user)")
    @GetMapping
    public ResponseEntity<List<TurfResponseDto>> all() {
        return ResponseEntity.ok(turfService.getAllTurfs());
    }

    @Operation(summary = "List my turfs (owner only)")
    @PreAuthorize("hasRole('OWNER')")
    @GetMapping("/me")
    public ResponseEntity<List<TurfResponseDto>> myTurfs(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(turfService.getMyTurfs(principal.getSubject()));
    }
}
