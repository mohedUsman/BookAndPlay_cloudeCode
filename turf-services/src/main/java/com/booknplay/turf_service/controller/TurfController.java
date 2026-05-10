package com.booknplay.turf_service.controller;

import com.booknplay.turf_service.dto.TurfRequestDto;
import com.booknplay.turf_service.dto.TurfResponseDto;
import com.booknplay.turf_service.entity.SportType;
import com.booknplay.turf_service.service.TurfService;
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
@RequestMapping("/api/turfs")
@RequiredArgsConstructor
public class TurfController {

    private final TurfService turfService;

    @Operation(summary = "Create a new turf (owner only)")
    @PreAuthorize("hasRole('OWNER')")
    @PostMapping
    public ResponseEntity<TurfResponseDto> addTurf(@Valid @RequestBody TurfRequestDto dto,
                                                   @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(turfService.addTurf(dto, uid(principal)));
    }

    @Operation(summary = "Get turf by ID (any authenticated user)")
    @GetMapping("/{id}")
    public ResponseEntity<TurfResponseDto> getTurf(@PathVariable Long id) {
        return ResponseEntity.ok(turfService.getTurfById(id));
    }

    @Operation(summary = "Update my turf (owner only)")
    @PreAuthorize("hasRole('OWNER')")
    @PutMapping("/{turfId}")
    public ResponseEntity<TurfResponseDto> updateTurf(@PathVariable Long turfId,
                                                      @Valid @RequestBody TurfRequestDto dto,
                                                      @AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(turfService.updateTurfById(turfId, dto, uid(principal)));
    }

    @Operation(summary = "Delete my turf (owner only)")
    @PreAuthorize("hasRole('OWNER')")
    @DeleteMapping("/{turfId}")
    public ResponseEntity<Void> deleteTurf(@PathVariable Long turfId,
                                           @AuthenticationPrincipal Jwt principal) {
        turfService.deleteTurfById(turfId, uid(principal));
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "List turfs with optional city + sport filters")
    @GetMapping
    public ResponseEntity<List<TurfResponseDto>> all(@RequestParam(required = false) String city,
                                                     @RequestParam(required = false) SportType sport) {
        return ResponseEntity.ok(turfService.getAllTurfs(city, sport));
    }

    @Operation(summary = "List my turfs (owner only)")
    @PreAuthorize("hasRole('OWNER')")
    @GetMapping("/me")
    public ResponseEntity<List<TurfResponseDto>> myTurfs(@AuthenticationPrincipal Jwt principal) {
        return ResponseEntity.ok(turfService.getMyTurfs(uid(principal)));
    }

    private static Long uid(Jwt principal) {
        Long uid = principal.getClaim("uid");
        if (uid == null) {
            throw new IllegalStateException("Token missing uid claim — please log in again");
        }
        return uid;
    }
}
