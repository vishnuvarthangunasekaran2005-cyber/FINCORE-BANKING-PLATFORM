package com.fincore.service;

import com.fincore.dto.request.*;
import com.fincore.dto.response.*;
import com.fincore.entity.*;
import com.fincore.exception.*;
import com.fincore.mapper.EntityMapper;
import com.fincore.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationService notificationService;
    private final EntityMapper mapper;
    private final PasswordEncoder passwordEncoder;

    public UserResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return mapper.toUserResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());

        return mapper.toUserResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public DashboardResponse getDashboard(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        var accounts = accountRepository.findByUser(user);
        var accountResponses = accounts.stream().map(mapper::toAccountResponse).toList();

        var totalBalance = accounts.stream()
            .map(Account::getBalance)
            .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);

        var accountIds = accounts.stream().map(Account::getId).toList();
        var recentTxns = transactionRepository.findByAccountIds(
            accountIds, PageRequest.of(0, 10)).map(mapper::toTransactionResponse).toList();

        long unread = notificationService.getUnreadCount(user.getId());

        return DashboardResponse.builder()
            .totalBalance(totalBalance)
            .totalIncome(java.math.BigDecimal.ZERO)
            .totalExpenses(java.math.BigDecimal.ZERO)
            .totalAccounts(accounts.size())
            .unreadNotifications(unread)
            .accounts(accountResponses)
            .recentTransactions(recentTxns)
            .build();
    }

    // Admin
    public Page<UserResponse> getAllUsers(String query, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (query != null && !query.isBlank()) {
            return userRepository.searchUsers(query, pageable).map(mapper::toUserResponse);
        }
        return userRepository.findAll(pageable).map(mapper::toUserResponse);
    }

    @Transactional
    public UserResponse updateUserStatus(Long userId, User.UserStatus status) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setStatus(status);
        return mapper.toUserResponse(userRepository.save(user));
    }

    public AdminStatsResponse getAdminStats() {
        long totalCustomers = userRepository.countByStatus(User.UserStatus.ACTIVE);
        long activeAccounts = accountRepository.countByStatus(Account.AccountStatus.ACTIVE);
        long totalTransactions = transactionRepository.count();
        var volume = transactionRepository.getTotalTransactionVolume();

        return AdminStatsResponse.builder()
            .totalCustomers(totalCustomers)
            .activeAccounts(activeAccounts)
            .totalTransactions(totalTransactions)
            .totalTransactionVolume(volume != null ? volume : java.math.BigDecimal.ZERO)
            .build();
    }
}
