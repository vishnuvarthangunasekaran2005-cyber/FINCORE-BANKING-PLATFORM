package com.fincore.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions", indexes = {
    @Index(name = "idx_txn_reference", columnList = "referenceNumber"),
    @Index(name = "idx_txn_idempotency", columnList = "idempotencyKey"),
    @Index(name = "idx_txn_source", columnList = "source_account_id"),
    @Index(name = "idx_txn_dest", columnList = "destination_account_id"),
    @Index(name = "idx_txn_created", columnList = "createdAt")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String referenceNumber;

    @Column(unique = true, length = 64)
    private String idempotencyKey;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal amount;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal balanceBeforeSource;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal balanceAfterSource;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal balanceBeforeDest;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal balanceAfterDest;

    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_account_id", nullable = false)
    private Account sourceAccount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_account_id", nullable = false)
    private Account destinationAccount;

    private String failureReason;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum TransactionStatus { PENDING, COMPLETED, FAILED, REVERSED }
    public enum TransactionType { TRANSFER, DEPOSIT, WITHDRAWAL }
}
