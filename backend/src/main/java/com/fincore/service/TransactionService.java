package com.fincore.service;

import com.fincore.dto.response.TransactionResponse;
import com.fincore.entity.*;
import com.fincore.exception.ResourceNotFoundException;
import com.fincore.mapper.EntityMapper;
import com.fincore.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final EntityMapper mapper;

    public Page<TransactionResponse> getUserTransactions(
            Long userId,
            Transaction.TransactionStatus status,
            LocalDateTime from,
            LocalDateTime to,
            int page, int size) {

        List<Long> accountIds = accountRepository.findByUserId(userId)
            .stream().map(Account::getId).toList();

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return transactionRepository.findFiltered(accountIds, status, from, to, pageable)
            .map(mapper::toTransactionResponse);
    }

    public TransactionResponse getByReference(String reference, Long userId) {
        Transaction txn = transactionRepository.findByReferenceNumber(reference)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + reference));

        List<Long> accountIds = accountRepository.findByUserId(userId)
            .stream().map(Account::getId).toList();

        boolean owns = accountIds.contains(txn.getSourceAccount().getId())
                    || accountIds.contains(txn.getDestinationAccount().getId());

        if (!owns) throw new ResourceNotFoundException("Transaction not found");
        return mapper.toTransactionResponse(txn);
    }

    public Page<TransactionResponse> getAllTransactions(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return transactionRepository.findAll(pageable).map(mapper::toTransactionResponse);
    }
}
