package com.fincore.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data @Builder
public class DashboardResponse {
    private BigDecimal totalBalance;
    private BigDecimal totalIncome;
    private BigDecimal totalExpenses;
    private long totalAccounts;
    private long unreadNotifications;
    private List<AccountResponse> accounts;
    private List<TransactionResponse> recentTransactions;
    private List<MonthlyStats> monthlyStats;

    @Data @Builder
    public static class MonthlyStats {
        private String month;
        private BigDecimal income;
        private BigDecimal expenses;
    }
}
