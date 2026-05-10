package com.booknplay.booking_services.service;


import com.booknplay.booking_services.dto.BookingRequestDto;
import com.booknplay.booking_services.dto.BookingResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface BookingService {
    BookingResponseDto createBooking(BookingRequestDto dto, Long userId);
    BookingResponseDto getBookingById(Long bookingId);
    List<BookingResponseDto> getBookingsByUserId(Long userId);
    Page<BookingResponseDto> getAllBookings(Pageable pageable);
    BookingResponseDto cancelBooking(Long bookingId, Long userId, boolean admin);
}
