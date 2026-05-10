package com.booknplay.turf_service.service;

import com.booknplay.turf_service.dto.TurfRequestDto;
import com.booknplay.turf_service.dto.TurfResponseDto;
import com.booknplay.turf_service.entity.SportType;

import java.util.List;

public interface TurfService {

    TurfResponseDto addTurf(TurfRequestDto dto, Long ownerId);

    TurfResponseDto updateTurfById(Long turfId, TurfRequestDto dto, Long ownerId);

    void deleteTurfById(Long turfId, Long ownerId);

    TurfResponseDto getTurfById(Long turfId);

    List<TurfResponseDto> getAllTurfs(String city, SportType sport);

    List<TurfResponseDto> getMyTurfs(Long ownerId);
}

