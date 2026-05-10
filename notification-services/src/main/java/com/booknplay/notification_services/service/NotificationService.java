package com.booknplay.notification_services.service;


import com.booknplay.notification_services.dto.BookingSuccessNotificationRequest;
import com.booknplay.notification_services.dto.NotificationResponse;
import com.booknplay.notification_services.dto.PaymentSuccessNotificationRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationService {
    NotificationResponse notifyBookingSuccess(BookingSuccessNotificationRequest request);
    NotificationResponse notifyPaymentSuccess(PaymentSuccessNotificationRequest request);

    Page<NotificationResponse> getMyNotifications(Long principalUserId, Pageable pageable);
    Page<NotificationResponse> getOwnerNotifications(Long principalUserId, Pageable pageable);
    Page<NotificationResponse> getAllNotifications(Pageable pageable);

    long countUnread(Long principalUserId);
    NotificationResponse markRead(Long notificationId, Long principalUserId);
}