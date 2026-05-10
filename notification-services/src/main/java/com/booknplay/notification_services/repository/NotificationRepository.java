package com.booknplay.notification_services.repository;

import com.booknplay.notification_services.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    Page<Notification> findByRecipientUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Page<Notification> findByTurfOwnerIdOrderByCreatedAtDesc(Long ownerId, Pageable pageable);
    long countByRecipientUserIdAndReadFalse(Long userId);
}
