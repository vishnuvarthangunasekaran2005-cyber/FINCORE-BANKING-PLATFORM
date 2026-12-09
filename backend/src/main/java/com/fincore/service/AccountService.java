package com.fincore.service;

import com.fincore.dto.request.CreateAccountRequest;
import com.fincore.dto.response.AccountResponse;
import com.fincore.entity.*;
import com.fincore.exception.*;
import com.fincore.mapper.EntityMapper;
import com.fincore.repository.*;
import com.fincore.util.AccountNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final AccountNumberGenerator accountNumberGenerator;
    private final EntityMapper mapper;

    @Transactional
    public AccountResponse createAccount(Long userId, CreateAccountRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Generate unique account number
        String accountNumber;
        int attempts = 0;
        do {
            accountNumber = accountNumberGenerator.generate();
            attempts++;
            if (attempts > 10) throw new BadRequestException("Could not generate unique account number");
        } while (accountRepository.existsByAccountNumber(accountNumber));

        Account account = Account.builder()
            .accountNumber(accountNumber)
            .accountType(request.getAccountType())
            .currency(request.getCurrency() != null ? request.getCurrency() : "INR")
            .user(user)
            .build();

        account = accountRepository.save(account);
        log.info("Account created: {} for user: {}", account.getAccountNumber(), user.getEmail());

        return mapper.toAccountResponse(account);
    }

    public List<AccountResponse> getUserAccounts(Long userId) {
        return accountRepository.findByUserId(userId)
            .stream().map(mapper::toAccountResponse).toList();
    }

    public AccountResponse getAccount(Long accountId, Long userId) {
        Account account = accountRepository.findById(accountId)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        if (!account.getUser().getId().equals(userId)) {
            throw new BadRequestException("Account does not belong to this user");
        }
        return mapper.toAccountResponse(account);
    }

    public AccountResponse getAccountByNumber(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountNumber));
        return mapper.toAccountResponse(account);
    }

    @Transactional
    public AccountResponse updateStatus(Long accountId, Account.AccountStatus status) {
        Account account = accountRepository.findById(accountId)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        account.setStatus(status);
        return mapper.toAccountResponse(accountRepository.save(account));
    }
}
