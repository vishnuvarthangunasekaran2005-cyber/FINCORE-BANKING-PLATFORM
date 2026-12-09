package com.fincore.controller;

import com.fincore.dto.response.NotificationResponse;
import com.fincore.entity.User;
import com.fincore.exception.ResourceNotFoundException;
import com.fincore.repository.UserRepository;
import com.fincore.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    private Long resolveUserId(UserDetails u) {
        return userRepository.findByEmail(u.getUsername())
            .map(User::getId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @GetMapping
    public ResponseEntity<Page<NotificationResponse>> getNotifications(
            @AuthenticationPrincipal UserDetails u,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
            notificationService.getUserNotifications(resolveUserId(u), page, size));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(Map.of("count", notificationService.getUnreadCount(resolveUserId(u))));
    }

    @PatchMapping("/mark-all-read")
    public ResponseEntity<Void> markAllRead(@AuthenticationPrincipal UserDetails u) {
        notificationService.markAllAsRead(resolveUserId(u));
        return ResponseEntity.noContent().build();
    }
}
