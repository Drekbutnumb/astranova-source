package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.ScheduleRequest;
import com.astranova.launchsys.dto.ScheduleSuggestion;
import com.astranova.launchsys.model.*;
import com.astranova.launchsys.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static java.util.Collections.emptyList;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiSchedulingServiceTest {

    @Mock private PadRepository padRepository;
    @Mock private RocketRepository rocketRepository;
    @Mock private SatelliteRepository satelliteRepository;
    @Mock private MissionRepository missionRepository;

    @InjectMocks private AiSchedulingService aiSchedulingService;

    private Rocket testRocket;
    private Pad testPad;
    private Satellite sat1, sat2;
    private ScheduleRequest req;

    @BeforeEach
    void setUp() {
        // Entities
        testRocket = new Rocket();
        testRocket.setId(1L);
        testRocket.setName("Phoenix Heavy");
        testRocket.setStatus(RocketStatus.READY);
        testRocket.setMaxPayloadLEO(22800.0);
        testRocket.setMaxPayloadSSO(18000.0);

        testPad = new Pad();
        testPad.setId(1L);
        testPad.setCode("PAD-A");
        testPad.setStatus(PadStatus.ACTIVE);

        sat1 = new Satellite();
        sat1.setId(1L);
        sat1.setMassKg(1200.0);
        sat1.setOrbitType(OrbitType.LEO);

        sat2 = new Satellite();
        sat2.setId(2L);
        sat2.setMassKg(850.0);
        sat2.setOrbitType(OrbitType.LEO);

        // Request (use setters; record accessors used in assertions)
        req = new ScheduleRequest();
        req.setStartRange(LocalDateTime.now().plusDays(5));
        req.setEndRange(LocalDateTime.now().plusDays(15));
        req.setOrbitType(OrbitType.LEO);
        req.setSatelliteIds(List.of(1L, 2L));
        req.setPreferredRocketId(1L); // REQUIRED by service
        req.setPreferredPadId(1L);    // REQUIRED by service
        req.setMinBufferHours(12);
        req.setMaxAttempts(10);
    }

    @Test
    @DisplayName("Suggests a feasible window with good conditions")
    void testSuggestSchedule_Success() {
        // Mocks actually used by service
        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(satelliteRepository.findAllById(List.of(1L,2L))).thenReturn(List.of(sat1, sat2));
        when(missionRepository.findAll()).thenReturn(emptyList());

        ScheduleSuggestion s = aiSchedulingService.suggestSchedule(req);

        assertNotNull(s);
        assertTrue(s.feasible());
        assertNotNull(s.suggestedStart());
        assertNotNull(s.suggestedEnd());
        assertEquals(testPad.getId(), s.padId());
        assertEquals(testRocket.getId(), s.rocketId());
        assertTrue(s.score() > 0.5, "Score should be > 0.5 under light load");

        double expectedMass = 1200.0 + 850.0;
        assertEquals(expectedMass, s.totalPayloadMass(), 0.0001);
        double expectedUtilPct = (expectedMass / 22800.0) * 100.0;
        assertEquals(expectedUtilPct, s.utilizationPercentage(), 0.1);
    }

    @Test
    @DisplayName("Returns no-feasible when payload exceeds capacity")
    void testSuggestSchedule_InsufficientCapacity() {
        Satellite heavy = new Satellite();
        heavy.setId(99L);
        heavy.setMassKg(25000.0); // > 22800 LEO capacity
        heavy.setOrbitType(OrbitType.LEO);

        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(satelliteRepository.findAllById(List.of(1L,2L))).thenReturn(List.of(heavy));
        when(missionRepository.findAll()).thenReturn(emptyList());

        ScheduleSuggestion s = aiSchedulingService.suggestSchedule(req);

        assertNotNull(s);
        assertFalse(s.feasible());
        assertTrue(s.message() != null && s.message().toLowerCase().contains("no feasible"));
    }

    @Test
    @DisplayName("Returns no-feasible when pad is in maintenance")
    void testSuggestSchedule_PadInMaintenance() {
        testPad.setStatus(PadStatus.MAINTENANCE);

        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(satelliteRepository.findAllById(List.of(1L,2L))).thenReturn(List.of(sat1, sat2));
        when(missionRepository.findAll()).thenReturn(emptyList());

        ScheduleSuggestion s = aiSchedulingService.suggestSchedule(req);

        assertNotNull(s);
        assertFalse(s.feasible());
        assertTrue(s.message() != null && s.message().toLowerCase().contains("no feasible"));
    }
}
