package com.fincore.service;

import com.fincore.dto.request.TransferRequest;
import com.fincore.dto.response.TransactionResponse;
import com.fincore.entity.*;
import com.fincore.exception.*;
import com.fincore.mapper.EntityMapper;
import com.fincore.repository.*;
import com.fincore.util.ReferenceNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransferService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationService notificationService;
    private final ReferenceNumberGenerator referenceNumberGenerator;
    private final EntityMapper mapper;
    private final RedisTemplate<String, String> redisTemplate;

    private static final String IDEMPOTENCY_PREFIX = "idempotency:";

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public TransactionResponse transfer(TransferRequest request, Long initiatorUserId) {
        String redisKey = IDEMPOTENCY_PREFIX + request.getIdempotencyKey();
        String cachedRef = redisTemplate.opsForValue().get(redisKey);
        if (cachedRef != null) {
            return transactionRepository.findByReferenceNumber(cachedRef)
                .map(mapper::toTransactionResponse)
                .orElseThrow(() -> new DuplicateTransactionException("Duplicate request detected"));
        }

        if (transactionRepository.findByIdempotencyKey(request.getIdempotencyKey()).isPresent()) {
            Transaction existing = transactionRepository.findByIdempotencyKey(
                request.getIdempotencyKey()).get();
            throw new DuplicateTransactionException(
                "Transaction already processed: " + existing.getReferenceNumber());
        }

        if (request.getSourceAccountNumber().equals(request.getDestinationAccountNumber())) {
            throw new BadRequestException("Cannot transfer to the same account");
        }

        Account source = accountRepository
            .findByAccountNumberWithLock(request.getSourceAccountNumber())
            .orElseThrow(() -> new ResourceNotFoundException("Source account not found"));

        if (!source.getUser().getId().equals(initiatorUserId)) {
            throw new BadRequestException("You do not own the source account");
        }

        if (source.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new BadRequestException("Source account is not active");
        }

        Account destination = accountRepository
            .findByAccountNumberWithLock(request.getDestinationAccountNumber())
            .orElseThrow(() -> new ResourceNotFoundException("Destination account not found"));

        if (destination.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new BadRequestException("Destination account is not active");
        }

        BigDecimal amount = request.getAmount();
        if (source.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException(
                "Insufficient balance. Available: " + source.getBalance());
        }

        BigDecimal srcBefore  = source.getBalance();
        BigDecimal destBefore = destination.getBalance();

        source.setBalance(srcBefore.subtract(amount));
        destination.setBalance(destBefore.add(amount));

        accountRepository.save(source);
        accountRepository.save(destination);

        String reference = referenceNumberGenerator.generate();

        Transaction txn = Transaction.builder()
            .referenceNumber(reference)
            .idempotencyKey(request.getIdempotencyKey())
            .amount(amount)
            .description(request.getDescription())
            .status(Transaction.TransactionStatus.COMPLETED)
            .type(Transaction.TransactionType.TRANSFER)
            .sourceAccount(source)
            .destinationAccount(destination)
            .balanceBeforeSource(srcBefore)
            .balanceAfterSource(source.getBalance())
            .balanceBeforeDest(destBefore)
            .balanceAfterDest(destination.getBalance())
            .build();

        transactionRepository.save(txn);

        redisTemplate.opsForValue().set(redisKey, reference, Duration.ofHours(24));

        notificationService.createTransactionNotification(source.getUser(), txn, "DEBIT");
        notificationService.createTransactionNotification(destination.getUser(), txn, "CREDIT");

        log.info("Transfer completed: {} | {} -> {} | Amount: {}",
            reference, source.getAccountNumber(), destination.getAccountNumber(), amount);

        return mapper.toTransactionResponse(txn);
    }
}
