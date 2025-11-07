package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.MissionDto;
import com.astranova.launchsys.model.*;
import com.astranova.launchsys.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import jakarta.persistence.EntityNotFoundException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MissionServiceTest {

    @Mock
    private MissionRepository missionRepository;

    @Mock
    private PadRepository padRepository;

    @Mock
    private RocketRepository rocketRepository;

    @Mock
    private SatelliteRepository satelliteRepository;

    @Mock
    private MissionPayloadRepository payloadRepository;

    @InjectMocks
    private MissionService missionService;

    private MissionDto testMissionDto;
    private Mission testMission;
    private Pad testPad;
    private Rocket testRocket;

    @BeforeEach
    void setUp() {
        // Setup test DTO
        testMissionDto = MissionDto.builder()
                .code("TEST-MISSION-001")
                .windowStart(LocalDateTime.of(2025, 5, 1, 10, 0))
                .windowEnd(LocalDateTime.of(2025, 5, 3, 10, 0))
                .status(MissionStatus.PLANNED)
                .padId(1L)
                .rocketId(1L)
                .build();

        // Setup test entities
        testPad = new Pad();
        testPad.setId(1L);
        testPad.setCode("PAD-A");
        testPad.setStatus(PadStatus.ACTIVE);

        testRocket = new Rocket();
        testRocket.setId(1L);
        testRocket.setName("Phoenix Heavy");
        testRocket.setStatus(RocketStatus.READY);
        testRocket.setMaxPayloadLEO(22800.0);
        testRocket.setFairingVolumeM3(412.0);

        testMission = new Mission();
        testMission.setId(1L);
        testMission.setCode("TEST-MISSION-001");
        testMission.setWindowStart(testMissionDto.getWindowStart());
        testMission.setWindowEnd(testMissionDto.getWindowEnd());
        testMission.setPad(testPad);
        testMission.setRocket(testRocket);
        testMission.setStatus(MissionStatus.PLANNED);
    }

    @Test
    @DisplayName("Should create mission successfully when all constraints are met")
    void testCreateMission_Success() {
        // Mock repository responses
        when(missionRepository.existsByCode(anyString())).thenReturn(false);
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));
        when(padRepository.countOverlappingMissions(anyLong(), any(), any(), isNull())).thenReturn(0L);
        when(rocketRepository.countOverlappingMissions(anyLong(), any(), any(), isNull())).thenReturn(0L);
        when(missionRepository.save(any(Mission.class))).thenReturn(testMission);

        // Execute
        MissionDto result = missionService.createMission(testMissionDto);

        // Verify
        assertNotNull(result);
        assertEquals("TEST-MISSION-001", result.getCode());
        assertEquals(MissionStatus.PLANNED, result.getStatus());
        verify(missionRepository).save(any(Mission.class));
    }

    @Test
    @DisplayName("Should reject mission when pad is in MAINTENANCE")
    void testCreateMission_PadInMaintenance() {
        testPad.setStatus(PadStatus.MAINTENANCE);

        when(missionRepository.existsByCode(anyString())).thenReturn(false);
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));

        // Execute and verify
        assertThrows(IllegalArgumentException.class,
                () -> missionService.createMission(testMissionDto),
                "Should reject mission when pad is in MAINTENANCE");
    }

    @Test
    @DisplayName("Should reject mission when rocket is not READY")
    void testCreateMission_RocketNotReady() {
        testRocket.setStatus(RocketStatus.INTEGRATION);

        when(missionRepository.existsByCode(anyString())).thenReturn(false);
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));

        // Execute and verify
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> missionService.createMission(testMissionDto));
        assertTrue(exception.getMessage().contains("Rocket must be in READY status"));
    }

    @Test
    @DisplayName("Should reject mission with overlapping pad schedule")
    void testCreateMission_PadOverlap() {
        when(missionRepository.existsByCode(anyString())).thenReturn(false);
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));
        when(padRepository.countOverlappingMissions(anyLong(), any(), any(), isNull())).thenReturn(1L);

        // Execute and verify
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> missionService.createMission(testMissionDto));
        assertTrue(exception.getMessage().contains("conflicting missions"));
    }

    @Test
    @DisplayName("Should reject mission with overlapping rocket schedule")
    void testCreateMission_RocketOverlap() {
        when(missionRepository.existsByCode(anyString())).thenReturn(false);
        when(padRepository.findById(1L)).thenReturn(Optional.of(testPad));
        when(rocketRepository.findById(1L)).thenReturn(Optional.of(testRocket));
        when(padRepository.countOverlappingMissions(anyLong(), any(), any(), isNull())).thenReturn(0L);
        when(rocketRepository.countOverlappingMissions(anyLong(), any(), any(), isNull())).thenReturn(1L);

        // Execute and verify
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> missionService.createMission(testMissionDto));
        assertTrue(exception.getMessage().contains("Rocket"));
        assertTrue(exception.getMessage().contains("conflicting missions"));
    }

    @Test
    @DisplayName("Should attach payloads successfully when capacity allows")
    void testAttachPayloads_Success() {
        // Setup satellites
        Satellite sat1 = new Satellite();
        sat1.setId(1L);
        sat1.setMassKg(1000.0);
        sat1.setOrbitType(OrbitType.LEO);

        Satellite sat2 = new Satellite();
        sat2.setId(2L);
        sat2.setMassKg(500.0);
        sat2.setOrbitType(OrbitType.LEO);

        when(missionRepository.findByIdWithPayloads(1L)).thenReturn(Optional.of(testMission));
        when(satelliteRepository.findByIds(anyList())).thenReturn(Arrays.asList(sat1, sat2));
        when(payloadRepository.existsByMissionIdAndSatelliteId(anyLong(), anyLong())).thenReturn(false);

        // Execute
        MissionDto result = missionService.attachPayloads(1L, Arrays.asList(1L, 2L));

        // Verify
        assertNotNull(result);
        verify(payloadRepository, times(2)).save(any(MissionPayload.class));
    }

    @Test
    @DisplayName("Should reject payloads when capacity exceeded")
    void testAttachPayloads_CapacityExceeded() {
        // Setup heavy satellite
        Satellite heavySat = new Satellite();
        heavySat.setId(1L);
        heavySat.setMassKg(30000.0); // Exceeds rocket capacity
        heavySat.setOrbitType(OrbitType.LEO);

        when(missionRepository.findByIdWithPayloads(1L)).thenReturn(Optional.of(testMission));
        when(satelliteRepository.findByIds(anyList())).thenReturn(Arrays.asList(heavySat));
        when(payloadRepository.existsByMissionIdAndSatelliteId(anyLong(), anyLong())).thenReturn(false);

        // Execute and verify
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> missionService.attachPayloads(1L, Arrays.asList(1L)));
        assertTrue(exception.getMessage().contains("exceeds rocket capacity"));
    }

    @Test
    @DisplayName("Should reject duplicate satellite attachment")
    void testAttachPayloads_DuplicateSatellite() {
        Satellite sat = new Satellite();
        sat.setId(1L);
        sat.setName("TestSat");
        sat.setMassKg(1000.0);
        sat.setOrbitType(OrbitType.LEO);

        when(missionRepository.findByIdWithPayloads(1L)).thenReturn(Optional.of(testMission));
        when(satelliteRepository.findByIds(anyList())).thenReturn(Arrays.asList(sat));
        when(payloadRepository.existsByMissionIdAndSatelliteId(1L, 1L)).thenReturn(true);

        // Execute and verify
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> missionService.attachPayloads(1L, Arrays.asList(1L)));
        assertTrue(exception.getMessage().contains("already attached"));
    }

    @Test
    @DisplayName("Should update mission status successfully")
    void testUpdateMissionStatus() {
        when(missionRepository.findById(1L)).thenReturn(Optional.of(testMission));
        when(missionRepository.save(any(Mission.class))).thenReturn(testMission);

        // Execute
        MissionDto result = missionService.updateMissionStatus(1L, MissionStatus.SCHEDULED);

        // Verify
        assertNotNull(result);
        verify(missionRepository).save(argThat(mission ->
                mission.getStatus() == MissionStatus.SCHEDULED
        ));
    }

    @Test
    @DisplayName("Should throw exception when mission not found")
    void testGetMissionById_NotFound() {
        when(missionRepository.findByIdWithPayloads(999L)).thenReturn(Optional.empty());

        // Execute and verify
        assertThrows(EntityNotFoundException.class,
                () -> missionService.getMissionById(999L),
                "Should throw EntityNotFoundException for non-existent mission");
    }

    @Test
    @DisplayName("Should validate window end after start")
    void testCreateMission_InvalidWindow() {
        testMissionDto.setWindowStart(LocalDateTime.of(2025, 5, 3, 10, 0));
        testMissionDto.setWindowEnd(LocalDateTime.of(2025, 5, 1, 10, 0)); // End before start

        when(missionRepository.existsByCode(anyString())).thenReturn(false);

        // Execute and verify
        assertThrows(IllegalArgumentException.class,
                () -> missionService.createMission(testMissionDto),
                "Should reject mission with invalid window");
    }
}