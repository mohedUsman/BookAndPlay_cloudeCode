package com.booknplay.booking_services.service;

import com.booknplay.booking_services.entity.TurfRef;
import com.booknplay.booking_services.repository.SlotRepository;
import com.booknplay.booking_services.repository.TurfRefRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/**
 * Nightly cron that pre-generates slots N days ahead for every turf in our local cache.
 * Owners only need to manually generate the very first day; everything else just appears.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SlotAutoGenerationService {

    private final TurfRefRepository turfRefRepository;
    private final SlotRepository slotRepository;
    private final SlotServiceImpl slotService;

    @Value("${booknplay.slots.lookahead-days:14}")
    private int lookaheadDays;

    /**
     * Cron expression default: every day at 01:00 server time.
     * Override with booknplay.slots.cron in application.properties.
     */
    @Scheduled(cron = "${booknplay.slots.cron:0 0 1 * * *}")
    @Transactional
    public void autoGenerate() {
        List<TurfRef> refs = turfRefRepository.findAll();
        log.info("[SlotAutoGen] running for {} cached turfs, {} days ahead", refs.size(), lookaheadDays);
        int generatedDays = 0;
        for (TurfRef ref : refs) {
            generatedDays += generateForTurf(ref);
        }
        log.info("[SlotAutoGen] done — generated slots for {} (turf, day) pairs", generatedDays);
    }

    private int generateForTurf(TurfRef ref) {
        LocalDate today = LocalDate.now();
        Set<DayOfWeek> operatingDays = ref.getOperatingDays();
        boolean openEveryDay = operatingDays == null || operatingDays.isEmpty();
        int created = 0;
        for (int i = 0; i < lookaheadDays; i++) {
            LocalDate date = today.plusDays(i);
            if (!openEveryDay && !operatingDays.contains(date.getDayOfWeek())) continue;
            if (!slotRepository.findByTurfIdAndDate(ref.getTurfId(), date).isEmpty()) continue;
            try {
                slotService.generateSlotsForDate(ref.getTurfId(), date,
                        ref.getAvailableFrom(), ref.getAvailableTo());
                created++;
            } catch (Exception e) {
                log.warn("[SlotAutoGen] turf {} date {} failed: {}", ref.getTurfId(), date, e.getMessage());
            }
        }
        return created;
    }
}
