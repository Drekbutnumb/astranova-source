package com.astranova.launchsys.service;

import com.astranova.launchsys.model.*;
import com.astranova.launchsys.repository.*;
import com.astranova.launchsys.util.TimeOverlapUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SchedulingService {

    private final MissionRepository missionRepository;
    private final PadRepository padRepository;
    private final RocketRepository rocketRepository;

    /**
     * Find available pads for a given time window.
     */
    public List<Pad> findAvailablePadsForWindow(LocalDateTime windowStart, LocalDateTime windowEnd) {
        return padRepository.findAvailablePadsForWindow(windowStart, windowEnd);
    }

    /**
     * Find available rockets for a given time window.
     */
    public List<Rocket> findAvailableRocketsForWindow(LocalDateTime windowStart, LocalDateTime windowEnd) {
        return rocketRepository.findAvailableRocketsForWindow(windowStart, windowEnd);
    }

    /**
     * Find rockets capable of carrying a specific payload mass.
     */
    public List<Rocket> findCapableRockets(Double requiredCapacity) {
        return rocketRepository.findCapableRockets(requiredCapacity);
    }

    /**
     * Check if a pad is available for a specific time window.
     */
    public boolean isPadAvailable(Long padId, LocalDateTime windowStart, LocalDateTime windowEnd) {
        return padRepository.countOverlappingMissions(padId, windowStart, windowEnd, null) == 0;
    }

    /**
     * Check if a rocket is available for a specific time window.
     */
    public boolean isRocketAvailable(Long rocketId, LocalDateTime windowStart, LocalDateTime windowEnd) {
        return rocketRepository.countOverlappingMissions(rocketId, windowStart, windowEnd, null) == 0;
    }

    /**
     * Get missions that would conflict with a proposed window for a specific pad.
     */
    public List<Mission> getConflictingMissionsForPad(Long padId,
                                                      LocalDateTime windowStart,
                                                      LocalDateTime windowEnd) {
        return missionRepository.findOverlappingMissionsForPad(padId, windowStart, windowEnd, null);
    }

    /**
     * Get missions that would conflict with a proposed window for a specific rocket.
     */
    public List<Mission> getConflictingMissionsForRocket(Long rocketId,
                                                         LocalDateTime windowStart,
                                                         LocalDateTime windowEnd) {
        return missionRepository.findOverlappingMissionsForRocket(rocketId, windowStart, windowEnd, null);
    }

    /**
     * Calculate pad load factor for a given time range.
     * Load factor = number of missions / days in range
     */
    public double calculatePadLoadFactor(Long padId, LocalDateTime rangeStart, LocalDateTime rangeEnd) {
        Long missionCount = missionRepository.countMissionsForPadInRange(padId, rangeStart, rangeEnd);
        long daysInRange = TimeOverlapUtil.getWindowDurationHours(rangeStart, rangeEnd) / 24;
        if (daysInRange <= 0) {
            return 0.0;
        }
        return (double) missionCount / daysInRange;
    }

    /**
     * Find the next available window for a pad starting from a given date.
     */
    public LocalDateTime findNextAvailableWindowForPad(Long padId,
                                                       LocalDateTime startFrom,
                                                       long windowDurationHours) {
        List<Mission> upcomingMissions = missionRepository
                .findOverlappingMissionsForPad(padId, startFrom, startFrom.plusMonths(6), null)
                .stream()
                .sorted((m1, m2) -> m1.getWindowStart().compareTo(m2.getWindowStart()))
                .collect(Collectors.toList());

        LocalDateTime candidateStart = startFrom;

        for (Mission mission : upcomingMissions) {
            LocalDateTime candidateEnd = candidateStart.plusHours(windowDurationHours);

            if (!TimeOverlapUtil.doWindowsOverlap(candidateStart, candidateEnd,
                    mission.getWindowStart(), mission.getWindowEnd())) {
                // No overlap, we found a window
                if (candidateEnd.isBefore(mission.getWindowStart()) || candidateEnd.isEqual(mission.getWindowStart())) {
                    return candidateStart;
                }
            }

            // Move candidate start to after this mission
            candidateStart = mission.getWindowEnd();
        }

        return candidateStart;
    }
}