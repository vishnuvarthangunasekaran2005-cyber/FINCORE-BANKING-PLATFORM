package com.fincore.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data @Builder
public class AdminStatsResponse {
    private long totalCustomers;
    private long activeAccounts;
    private long totalTransactions;
    private BigDecimal totalTransactionVolume;
}
