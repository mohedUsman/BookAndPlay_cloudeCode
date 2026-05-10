package com.booknplay.userservice.controller;

import com.booknplay.userservice.dto.AuthResponse;
import com.booknplay.userservice.dto.LoginRequest;
import com.booknplay.userservice.dto.UserDto;
import com.booknplay.userservice.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Authentication APIs", description = "User registration and login")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;

    @Operation(summary = "Register a new user",
            description = "Defaults to ROLE_USER when roles are omitted. Only ROLE_OWNER can grant ROLE_ADMIN.")
    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody UserDto request) {
        logger.info("Register API called with email: {}", request.getEmail());
        return ResponseEntity.ok(authService.register(request));
    }

    @Operation(summary = "Login with email and password",
            description = "Returns JSON: { accessToken, tokenType, expiresAt, email, roles }")
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        logger.info("Login successful for email: {}", request.getEmail());
        return ResponseEntity.ok(response);
    }
}
