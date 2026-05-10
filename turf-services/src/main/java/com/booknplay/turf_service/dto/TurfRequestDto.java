package com.booknplay.turf_service.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;

@Data
public class TurfRequestDto {
    @NotBlank(message = "name is required")
    @Size(max = 255, message = "name must be at most 255 characters")
    private String name;

    @Valid
    @NotNull(message = "address is required")
    private AddressDto address;

    @Valid
    @NotEmpty(message = "sportOptions is required and cannot be empty")
    private List<TurfSportOptionDto> sportOptions;

    @Positive(message = "pricePerHour must be positive")
    @NotNull(message = "pricePerHour is required")
    private Double pricePerHour;

    @NotNull(message = "availableFrom is required")
    private LocalTime availableFrom;

    @NotNull(message = "availableTo is required")
    private LocalTime availableTo;

    // Optional. If empty, the turf is open every day. Use any subset of MONDAY..SUNDAY.
    private Set<DayOfWeek> operatingDays;

    @JsonIgnore
    @AssertTrue(message = "availableTo must be after availableFrom")
    public boolean isAvailabilityWindowValid() {
        return availableFrom == null || availableTo == null || availableFrom.isBefore(availableTo);
    }
}
