package com.fincore.dto.response;

import com.fincore.entity.Transaction;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder
public class TransactionResponse {
    private Long id;
    private String referenceNumber;
    private BigDecimal amount;
    private String description;
    private Transaction.TransactionStatus status;
    private Transaction.TransactionType type;
    private String sourceAccountNumber;
    private String destinationAccountNumber;
    private String sourceOwner;
    private String destinationOwner;
    private BigDecimal balanceAfterSource;
    private BigDecimal balanceAfterDest;
    private LocalDateTime createdAt;
}
