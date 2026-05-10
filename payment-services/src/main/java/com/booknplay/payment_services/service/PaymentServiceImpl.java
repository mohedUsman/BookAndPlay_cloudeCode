    package com.booknplay.payment_services.service;

    import com.booknplay.payment_services.client.BookingClient;
    import com.booknplay.payment_services.dto.BookingDto;
    import com.booknplay.payment_services.dto.PaymentRequestDto;
    import com.booknplay.payment_services.dto.PaymentResponseDto;
    import com.booknplay.payment_services.entity.Payment;
    import com.booknplay.payment_services.entity.PaymentStatus;
    import com.booknplay.payment_services.event.PaymentCreatedEvent;
    import com.booknplay.payment_services.exception.CustomException;
    import com.booknplay.payment_services.exception.DuplicatePaymentException;
    import com.booknplay.payment_services.repository.PaymentRepository;
    import lombok.RequiredArgsConstructor;
    import org.springframework.context.ApplicationEventPublisher;
    import org.springframework.stereotype.Service;

    import java.util.List;

    @Service
    @RequiredArgsConstructor
    public class PaymentServiceImpl implements PaymentService {

        private final PaymentRepository paymentRepository;
        private final BookingClient bookingClient;
        private final ApplicationEventPublisher eventPublisher;

        @Override
        public PaymentResponseDto initiatePayment(PaymentRequestDto request, Long principalUserId) {
            if (request.getBookingId() == null) {
                throw new CustomException("bookingId is required");
            }
            if (principalUserId == null) {
                throw new CustomException("Authenticated user id missing from token");
            }

            // Reject duplicate payment for the same booking
            paymentRepository.findByBookingId(request.getBookingId()).ifPresent(existing -> {
                throw new DuplicatePaymentException("A payment already exists for booking " + request.getBookingId());
            });

            BookingDto booking = bookingClient.getBookingById(request.getBookingId());
            if (booking == null) {
                throw new CustomException("Booking not found");
            }

            if (!booking.getUserId().equals(principalUserId)) {
                throw new CustomException("You can only pay for your own booking");
            }

            double amount = booking.getTotalAmount() != null ? booking.getTotalAmount() : 0.0;
            if (request.getAmount() != null) {
                if (request.getAmount() <= 0) {
                    throw new CustomException("Provided amount must be positive");
                }
                amount = request.getAmount();
            }
            if (amount <= 0) {
                throw new CustomException("Amount to pay must be greater than zero");
            }

            Long turfOwnerId = null; // resolved from turf-service in a future iteration

            Payment payment = Payment.builder()
                    .bookingId(booking.getBookingId())
                    .payerUserId(principalUserId)
                    .turfOwnerId(turfOwnerId)
                    .amount(amount)
                    .status(PaymentStatus.SUCCESS)
                    .build();

            Payment saved = paymentRepository.save(payment);

            eventPublisher.publishEvent(new PaymentCreatedEvent(saved.getId(), saved.getBookingId(), saved.getPayerUserId(), saved.getAmount()));

            return toResponse(saved);
        }

        @Override
        public PaymentResponseDto getPaymentById(Long paymentId, Long principalUserId, boolean admin, boolean owner) {
            Payment payment = paymentRepository.findById(paymentId)
                    .orElseThrow(() -> new CustomException("Payment not found"));

            if (admin) return toResponse(payment);
            if (owner && payment.getTurfOwnerId() != null && principalUserId.equals(payment.getTurfOwnerId())) {
                return toResponse(payment);
            }
            if (payment.getPayerUserId().equals(principalUserId)) {
                return toResponse(payment);
            }
            throw new CustomException("Not authorized to view this payment");
        }

        @Override
        public List<PaymentResponseDto> getMyPayments(Long principalUserId) {
            var payments = paymentRepository.findByPayerUserId(principalUserId);
            return payments.stream().map(this::toResponse).toList();
        }

        @Override
        public List<PaymentResponseDto> getOwnerPayments(Long principalUserId) {
            var payments = paymentRepository.findByTurfOwnerId(principalUserId);
            return payments.stream().map(this::toResponse).toList();
        }

        @Override
        public List<PaymentResponseDto> getAllPayments() {
            return paymentRepository.findAll().stream().map(this::toResponse).toList();
        }

        @Override
        public PaymentResponseDto refund(Long paymentId, Long principalUserId, boolean admin) {
            Payment payment = paymentRepository.findById(paymentId)
                    .orElseThrow(() -> new CustomException("Payment not found"));
            if (!admin && !payment.getPayerUserId().equals(principalUserId)) {
                throw new CustomException("Only the payer or an admin can refund this payment");
            }
            if (payment.getStatus() == PaymentStatus.REFUNDED) {
                throw new CustomException("Payment is already refunded");
            }
            payment.setStatus(PaymentStatus.REFUNDED);
            return toResponse(paymentRepository.save(payment));
        }

        private PaymentResponseDto toResponse(Payment p) {
            return PaymentResponseDto.builder()
                    .paymentId(p.getId())
                    .bookingId(p.getBookingId())
                    .payerUserId(p.getPayerUserId())
                    .turfOwnerId(p.getTurfOwnerId())
                    .amount(p.getAmount())
                    .status(p.getStatus().name())
                    .createdAt(p.getCreatedAt())
                    .build();
        }
    }
