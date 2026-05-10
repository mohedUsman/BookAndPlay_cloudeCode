package com.booknplay.payment_services.service;


import com.booknplay.payment_services.dto.PaymentRequestDto;
import com.booknplay.payment_services.dto.PaymentResponseDto;

import java.util.List;

public interface PaymentService {
    PaymentResponseDto initiatePayment(PaymentRequestDto request, Long principalUserId);
    PaymentResponseDto getPaymentById(Long paymentId, Long principalUserId, boolean admin, boolean owner);
    List<PaymentResponseDto> getMyPayments(Long principalUserId);
    List<PaymentResponseDto> getOwnerPayments(Long principalUserId);
    List<PaymentResponseDto> getAllPayments();
    PaymentResponseDto refund(Long paymentId, Long principalUserId, boolean admin);
}