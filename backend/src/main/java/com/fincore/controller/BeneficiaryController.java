package com.fincore.controller;

import com.fincore.dto.request.BeneficiaryRequest;
import com.fincore.dto.response.BeneficiaryResponse;
import com.fincore.entity.User;
import com.fincore.exception.ResourceNotFoundException;
import com.fincore.repository.UserRepository;
import com.fincore.service.BeneficiaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/beneficiaries")
@RequiredArgsConstructor
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;
    private final UserRepository userRepository;

    private Long resolveUserId(UserDetails u) {
        return userRepository.findByEmail(u.getUsername())
            .map(User::getId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @GetMapping
    public ResponseEntity<List<BeneficiaryResponse>> getAll(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(beneficiaryService.getUserBeneficiaries(resolveUserId(u)));
    }

    @PostMapping
    public ResponseEntity<BeneficiaryResponse> add(
            @AuthenticationPrincipal UserDetails u,
            @Valid @RequestBody BeneficiaryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(beneficiaryService.addBeneficiary(resolveUserId(u), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BeneficiaryResponse> update(
            @AuthenticationPrincipal UserDetails u,
            @PathVariable Long id,
            @Valid @RequestBody BeneficiaryRequest request) {
        return ResponseEntity.ok(beneficiaryService.updateBeneficiary(resolveUserId(u), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserDetails u,
            @PathVariable Long id) {
        beneficiaryService.deleteBeneficiary(resolveUserId(u), id);
        return ResponseEntity.noContent().build();
    }
}
