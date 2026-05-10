package com.booknplay.notification_services.service;

import com.booknplay.notification_services.dto.BookingSuccessNotificationRequest;
import com.booknplay.notification_services.dto.NotificationResponse;
import com.booknplay.notification_services.dto.PaymentSuccessNotificationRequest;
import com.booknplay.notification_services.entity.Notification;
import com.booknplay.notification_services.entity.NotificationType;
import com.booknplay.notification_services.exception.CustomException;
import com.booknplay.notification_services.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    @Override
    public NotificationResponse notifyBookingSuccess(BookingSuccessNotificationRequest request) {
        validateIds(request.getRecipientUserId(), request.getTurfOwnerId(), request.getTurfId());
        Notification notification = Notification.builder()
                .type(NotificationType.BOOKING_SUCCESS)
                .bookingId(request.getBookingId())
                .turfId(request.getTurfId())
                .recipientUserId(request.getRecipientUserId())
                .turfOwnerId(request.getTurfOwnerId())
                .read(false)
                .message(request.getMessage() != null
                        ? request.getMessage()
                        : "Booking #" + request.getBookingId() + " confirmed.")
                .build();

        return toResponse(notificationRepository.save(notification));
    }

    @Override
    public NotificationResponse notifyPaymentSuccess(PaymentSuccessNotificationRequest request) {
        validateIds(request.getRecipientUserId(), request.getTurfOwnerId(), request.getTurfId());
        Notification notification = Notification.builder()
                .type(NotificationType.PAYMENT_SUCCESS)
                .paymentId(request.getPaymentId())
                .bookingId(request.getBookingId())
                .turfId(request.getTurfId())
                .recipientUserId(request.getRecipientUserId())
                .turfOwnerId(request.getTurfOwnerId())
                .read(false)
                .message(request.getMessage() != null
                        ? request.getMessage()
                        : "Payment #" + request.getPaymentId() + " completed for booking #" + request.getBookingId() + ".")
                .build();

        return toResponse(notificationRepository.save(notification));
    }

    @Override
    public Page<NotificationResponse> getMyNotifications(Long principalUserId, Pageable pageable) {
        return notificationRepository.findByRecipientUserIdOrderByCreatedAtDesc(principalUserId, pageable)
                .map(this::toResponse);
    }

    @Override
    public Page<NotificationResponse> getOwnerNotifications(Long principalUserId, Pageable pageable) {
        return notificationRepository.findByTurfOwnerIdOrderByCreatedAtDesc(principalUserId, pageable)
                .map(this::toResponse);
    }

    @Override
    public Page<NotificationResponse> getAllNotifications(Pageable pageable) {
        return notificationRepository.findAll(pageable).map(this::toResponse);
    }

    @Override
    public long countUnread(Long principalUserId) {
        return notificationRepository.countByRecipientUserIdAndReadFalse(principalUserId);
    }

    @Override
    public NotificationResponse markRead(Long notificationId, Long principalUserId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new CustomException("Notification not found"));
        if (!n.getRecipientUserId().equals(principalUserId)) {
            throw new CustomException("You can only mark your own notifications as read");
        }
        n.setRead(true);
        return toResponse(notificationRepository.save(n));
    }

    private void validateIds(Long recipientUserId, Long turfOwnerId, Long turfId) {
        if (recipientUserId == null || turfOwnerId == null || turfId == null) {
            throw new CustomException("recipientUserId, turfOwnerId, and turfId are required");
        }
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .type(n.getType().name())
                .bookingId(n.getBookingId())
                .paymentId(n.getPaymentId())
                .turfId(n.getTurfId())
                .recipientUserId(n.getRecipientUserId())
                .turfOwnerId(n.getTurfOwnerId())
                .message(n.getMessage())
                .read(Boolean.TRUE.equals(n.getRead()))
                .createdAt(n.getCreatedAt())
                .build();
    }
}