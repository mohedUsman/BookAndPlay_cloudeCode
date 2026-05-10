package com.booknplay.booking_services.dto;

import lombok.Data;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Set;

@Data
public class TurfDto {
    private Long id;
    private Long ownerId;
    private String name;
    private Double pricePerHour;
    private LocalTime availableFrom;
    private LocalTime availableTo;
    private Set<DayOfWeek> operatingDays;
    private AddressDto address;
}
