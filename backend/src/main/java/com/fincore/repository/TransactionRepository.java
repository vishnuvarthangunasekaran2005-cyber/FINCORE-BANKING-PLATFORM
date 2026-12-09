package com.fincore.repository;

import com.fincore.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByReferenceNumber(String referenceNumber);

    Optional<Transaction> findByIdempotencyKey(String idempotencyKey);

    @Query("SELECT t FROM Transaction t WHERE " +
           "(t.sourceAccount.id IN :accountIds OR t.destinationAccount.id IN :accountIds) " +
           "ORDER BY t.createdAt DESC")
    Page<Transaction> findByAccountIds(@Param("accountIds") java.util.List<Long> accountIds, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE " +
           "(t.sourceAccount.id IN :accountIds OR t.destinationAccount.id IN :accountIds) " +
           "AND (:status IS NULL OR t.status = :status) " +
           "AND (:from IS NULL OR t.createdAt >= :from) " +
           "AND (:to IS NULL OR t.createdAt <= :to) " +
           "ORDER BY t.createdAt DESC")
    Page<Transaction> findFiltered(
        @Param("accountIds") java.util.List<Long> accountIds,
        @Param("status") Transaction.TransactionStatus status,
        @Param("from") LocalDateTime from,
        @Param("to") LocalDateTime to,
        Pageable pageable
    );

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.status = 'COMPLETED'")
    BigDecimal getTotalTransactionVolume();

    long countByStatus(Transaction.TransactionStatus status);
}
