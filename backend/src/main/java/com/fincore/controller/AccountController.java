package com.fincore.controller;

import com.fincore.dto.request.CreateAccountRequest;
import com.fincore.dto.response.AccountResponse;
import com.fincore.entity.Account;
import com.fincore.entity.User;
import com.fincore.exception.ResourceNotFoundException;
import com.fincore.repository.UserRepository;
import com.fincore.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;
    private final UserRepository userRepository;

    private Long resolveUserId(UserDetails u) {
        return userRepository.findByEmail(u.getUsername())
            .map(User::getId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @PostMapping
    public ResponseEntity<AccountResponse> createAccount(
            @AuthenticationPrincipal UserDetails u,
            @Valid @RequestBody CreateAccountRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(accountService.createAccount(resolveUserId(u), request));
    }

    @GetMapping
    public ResponseEntity<List<AccountResponse>> getMyAccounts(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(accountService.getUserAccounts(resolveUserId(u)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccount(
            @AuthenticationPrincipal UserDetails u,
            @PathVariable Long id) {
        return ResponseEntity.ok(accountService.getAccount(id, resolveUserId(u)));
    }

    @GetMapping("/verify/{accountNumber}")
    public ResponseEntity<AccountResponse> verifyAccount(@PathVariable String accountNumber) {
        return ResponseEntity.ok(accountService.getAccountByNumber(accountNumber));
    }
}
