package com.fincore.dto.response;

import com.fincore.entity.Account;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder
public class AccountResponse {
    private Long id;
    private String accountNumber;
    private Account.AccountType accountType;
    private BigDecimal balance;
    private Account.AccountStatus status;
    private String currency;
    private Long userId;
    private String ownerName;
    private LocalDateTime createdAt;
}
