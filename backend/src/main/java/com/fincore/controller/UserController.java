package com.fincore.controller;

import com.fincore.dto.request.ChangePasswordRequest;
import com.fincore.dto.request.UpdateProfileRequest;
import com.fincore.dto.response.DashboardResponse;
import com.fincore.dto.response.UserResponse;
import com.fincore.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(userService.getProfile(u.getUsername()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateProfile(
            @AuthenticationPrincipal UserDetails u,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(u.getUsername(), request));
    }

    @PatchMapping("/me/password")
    public ResponseEntity<Void> changePassword(
            @AuthenticationPrincipal UserDetails u,
            @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(u.getUsername(), request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me/dashboard")
    public ResponseEntity<DashboardResponse> getDashboard(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(userService.getDashboard(u.getUsername()));
    }
}
