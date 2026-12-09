package com.fincore.controller;

import com.fincore.dto.request.TransferRequest;
import com.fincore.dto.response.TransactionResponse;
import com.fincore.entity.User;
import com.fincore.exception.ResourceNotFoundException;
import com.fincore.repository.UserRepository;
import com.fincore.service.TransferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transfers")
@RequiredArgsConstructor
public class TransferController {

    private final TransferService transferService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<TransactionResponse> transfer(
            @AuthenticationPrincipal UserDetails u,
            @Valid @RequestBody TransferRequest request) {

        Long userId = userRepository.findByEmail(u.getUsername())
            .map(User::getId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(transferService.transfer(request, userId));
    }
}
