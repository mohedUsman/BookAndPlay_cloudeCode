package com.booknplay.userservice.controller;

import com.booknplay.userservice.dto.PasswordChangeDto;
import com.booknplay.userservice.dto.UserDto;
import com.booknplay.userservice.dto.UserResponseDto;
import com.booknplay.userservice.service.UserService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserResponseDto> getCurrentUser(Principal principal) {
        return ResponseEntity.ok(UserResponseDto.from(userService.getCurrentUser(principal)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserResponseDto> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(UserResponseDto.from(userService.getUserById(id)));
    }

    @GetMapping("/email/{email}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserResponseDto> getUserByEmail(@PathVariable String email) {
        return ResponseEntity.ok(UserResponseDto.from(userService.getUserByEmail(email)));
    }

    @PutMapping("/me")
    @Transactional
    public ResponseEntity<String> updateCurrentUser(@Valid @RequestBody UserDto request,
                                                    Principal principal) {
        String result = userService.updateCurrentUser(request, principal);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/me/password")
    @Transactional
    public ResponseEntity<String> changePassword(@Valid @RequestBody PasswordChangeDto dto,
                                                 Principal principal) {
        String result = userService.changePassword(dto, principal);
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/me")
    @Transactional
    public ResponseEntity<String> deleteCurrentUser(Principal principal) {
        String result = userService.deleteCurrentUser(principal);

        SecurityContextHolder.clearContext();

        return ResponseEntity.ok(result);
    }
}
