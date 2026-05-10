package com.booknplay.booking_services.service;


import com.booknplay.booking_services.client.TurfClient;
import com.booknplay.booking_services.dto.SlotDto;
import com.booknplay.booking_services.dto.TurfDto;
import com.booknplay.booking_services.entity.Slot;
import com.booknplay.booking_services.entity.TurfRef;
import com.booknplay.booking_services.exception.CustomException;
import com.booknplay.booking_services.repository.SlotRepository;
import com.booknplay.booking_services.repository.TurfRefRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class SlotServiceImpl implements SlotService {

    private final SlotRepository slotRepository;
    private final TurfClient turfClient;
    private final TurfRefRepository turfRefRepository;

    @Override
    @Transactional
    public List<SlotDto> createSlots(@Valid SlotDto slotDto, Long userId) {
        TurfDto turf = turfClient.getTurfById(slotDto.getTurfId());

        if (!turf.getOwnerId().equals(userId)) {
            throw new CustomException("You are not the owner of this turf.");
        }

        Set<DayOfWeek> operatingDays = turf.getOperatingDays();
        if (operatingDays != null && !operatingDays.isEmpty()
                && !operatingDays.contains(slotDto.getDate().getDayOfWeek())) {
            throw new CustomException(
                    "Turf is closed on " + slotDto.getDate().getDayOfWeek() + " (" + slotDto.getDate() + ")."
            );
        }

        if (!slotRepository.findByTurfIdAndDate(slotDto.getTurfId(), slotDto.getDate()).isEmpty()) {
            throw new CustomException("Slots already exist for this turf on " + slotDto.getDate());
        }

        List<Slot> created = generateSlotsForDate(slotDto.getTurfId(), slotDto.getDate(),
                turf.getAvailableFrom(), turf.getAvailableTo());

        // Refresh local cache so the auto-generation cron knows about this turf
        upsertTurfRef(turf);

        return created.stream().map(this::mapToDto).toList();
    }

    /**
     * Internal helper used by both manual creation and the nightly cron.
     */
    public List<Slot> generateSlotsForDate(Long turfId, LocalDate date, LocalTime from, LocalTime to) {
        int fixedDurationMinutes = 60;
        if (from == null || to == null || !from.isBefore(to)) {
            throw new CustomException("Invalid turf availability window");
        }

        List<Slot> toCreate = new ArrayList<>();
        LocalTime cursor = from;
        while (!cursor.plusMinutes(fixedDurationMinutes).isAfter(to)) {
            LocalTime next = cursor.plusMinutes(fixedDurationMinutes);
            toCreate.add(Slot.builder()
                    .turfId(turfId)
                    .date(date)
                    .startTime(cursor)
                    .endTime(next)
                    .isBooked(false)
                    .build());
            cursor = next;
        }

        if (toCreate.isEmpty()) {
            throw new CustomException("No slots created (invalid range).");
        }
        return slotRepository.saveAll(toCreate);
    }

    private void upsertTurfRef(TurfDto turf) {
        TurfRef ref = turfRefRepository.findById(turf.getId()).orElse(new TurfRef());
        ref.setTurfId(turf.getId());
        ref.setOwnerId(turf.getOwnerId());
        ref.setAvailableFrom(turf.getAvailableFrom());
        ref.setAvailableTo(turf.getAvailableTo());
        ref.setOperatingDays(turf.getOperatingDays() == null
                ? EnumSet.noneOf(DayOfWeek.class)
                : EnumSet.copyOf(turf.getOperatingDays()));
        turfRefRepository.save(ref);
    }

    @Override
    public List<SlotDto> getSlotsByTurfAndDate(Long turfId, LocalDate date) {
        return slotRepository.findByTurfIdAndDate(turfId, date)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    private SlotDto mapToDto(Slot slot) {
        return SlotDto.builder()
                .id(slot.getId())
                .turfId(slot.getTurfId())
                .from(slot.getStartTime())
                .to(slot.getEndTime())
                .date(slot.getDate())
                .booked(Boolean.TRUE.equals(slot.getIsBooked()))
                .build();
    }
}
