package com.fincore.mapper;

import com.fincore.dto.response.*;
import com.fincore.entity.*;
import org.springframework.stereotype.Component;

@Component
public class EntityMapper {

    public UserResponse toUserResponse(User user) {
        return UserResponse.builder()
            .id(user.getId())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .email(user.getEmail())
            .phone(user.getPhone())
            .address(user.getAddress())
            .role(user.getRole())
            .status(user.getStatus())
            .createdAt(user.getCreatedAt())
            .build();
    }

    public AccountResponse toAccountResponse(Account account) {
        return AccountResponse.builder()
            .id(account.getId())
            .accountNumber(account.getAccountNumber())
            .accountType(account.getAccountType())
            .balance(account.getBalance())
            .status(account.getStatus())
            .currency(account.getCurrency())
            .userId(account.getUser().getId())
            .ownerName(account.getUser().getFullName())
            .createdAt(account.getCreatedAt())
            .build();
    }

    public TransactionResponse toTransactionResponse(Transaction txn) {
        return TransactionResponse.builder()
            .id(txn.getId())
            .referenceNumber(txn.getReferenceNumber())
            .amount(txn.getAmount())
            .description(txn.getDescription())
            .status(txn.getStatus())
            .type(txn.getType())
            .sourceAccountNumber(txn.getSourceAccount().getAccountNumber())
            .destinationAccountNumber(txn.getDestinationAccount().getAccountNumber())
            .sourceOwner(txn.getSourceAccount().getUser().getFullName())
            .destinationOwner(txn.getDestinationAccount().getUser().getFullName())
            .balanceAfterSource(txn.getBalanceAfterSource())
            .balanceAfterDest(txn.getBalanceAfterDest())
            .createdAt(txn.getCreatedAt())
            .build();
    }

    public BeneficiaryResponse toBeneficiaryResponse(Beneficiary b) {
        return BeneficiaryResponse.builder()
            .id(b.getId())
            .name(b.getName())
            .accountNumber(b.getAccountNumber())
            .bankName(b.getBankName())
            .nickname(b.getNickname())
            .email(b.getEmail())
            .createdAt(b.getCreatedAt())
            .build();
    }

    public NotificationResponse toNotificationResponse(Notification n) {
        return NotificationResponse.builder()
            .id(n.getId())
            .title(n.getTitle())
            .message(n.getMessage())
            .type(n.getType())
            .read(n.isRead())
            .createdAt(n.getCreatedAt())
            .build();
    }
}
