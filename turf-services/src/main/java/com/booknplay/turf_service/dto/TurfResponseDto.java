package com.booknplay.turf_service.dto;

import lombok.Builder;
import lombok.Data;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;

@Data
@Builder
public class TurfResponseDto {
    private Long id;
    private Long ownerId;
    private String name;
    private AddressDto address;
    private Double pricePerHour;
    private LocalTime availableFrom;
    private LocalTime availableTo;
    private Set<DayOfWeek> operatingDays;
    private List<TurfSportOptionDto> sportOptions;
}
