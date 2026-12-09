package com.fincore.service;

import com.fincore.dto.response.NotificationResponse;
import com.fincore.entity.*;
import com.fincore.repository.NotificationRepository;
import com.fincore.mapper.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EntityMapper mapper;

    public void createTransactionNotification(User user, Transaction txn, String direction) {
        String title = direction.equals("DEBIT") ? "Money Sent" : "Money Received";
        String msg = direction.equals("DEBIT")
            ? String.format("You sent ₹%.2f to %s. Ref: %s",
                txn.getAmount(), txn.getDestinationAccount().getUser().getFullName(),
                txn.getReferenceNumber())
            : String.format("You received ₹%.2f from %s. Ref: %s",
                txn.getAmount(), txn.getSourceAccount().getUser().getFullName(),
                txn.getReferenceNumber());

        Notification notification = Notification.builder()
            .title(title)
            .message(msg)
            .type(Notification.NotificationType.TRANSACTION)
            .user(user)
            .build();

        notificationRepository.save(notification);
    }

    public Page<NotificationResponse> getUserNotifications(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return notificationRepository
            .findByUserIdOrderByCreatedAtDesc(userId, pageable)
            .map(mapper::toNotificationResponse);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }
}
