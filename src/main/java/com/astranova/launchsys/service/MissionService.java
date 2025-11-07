package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.MissionDto;
import com.astranova.launchsys.dto.MissionPayloadDto;
import com.astranova.launchsys.model.*;
import com.astranova.launchsys.repository.*;
import com.astranova.launchsys.util.CapacityUtils;
import com.astranova.launchsys.util.TimeOverlapUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MissionService {

    private final MissionRepository missionRepository;
    private final PadRepository padRepository;
    private final RocketRepository rocketRepository;
    private final SatelliteRepository satelliteRepository;
    private final MissionPayloadRepository payloadRepository;

    @Transactional(readOnly = true)
    public Page<MissionDto> getAllMissions(Pageable pageable) {
        return missionRepository.findAll(pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<MissionDto> getMissionsByStatus(MissionStatus status, Pageable pageable) {
        return missionRepository.findByStatus(status, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<MissionDto> getMissionsInWindow(LocalDateTime from, LocalDateTime to, Pageable pageable) {
        return missionRepository.findMissionsInWindow(from, to, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<MissionDto> getMissionsByStatusAndWindow(MissionStatus status,
                                                         LocalDateTime from,
                                                         LocalDateTime to,
                                                         Pageable pageable) {
        return missionRepository.findByStatusAndWindow(status, from, to, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public MissionDto getMissionById(Long id) {
        Mission mission = missionRepository.findByIdWithPayloads(id)
                .orElseThrow(() -> new EntityNotFoundException("Mission not found with id: " + id));
        return toDtoWithPayloads(mission);
    }

    public MissionDto createMission(MissionDto dto) {
        // Validate unique code
        if (missionRepository.existsByCode(dto.getCode())) {
            throw new IllegalArgumentException("Mission already exists with code: " + dto.getCode());
        }

        // Validate window
        if (!TimeOverlapUtil.isValidWindow(dto.getWindowStart(), dto.getWindowEnd())) {
            throw new IllegalArgumentException("Invalid window: end must be after start");
        }

        // Get entities
        Pad pad = padRepository.findById(dto.getPadId())
                .orElseThrow(() -> new EntityNotFoundException("Pad not found with id: " + dto.getPadId()));
        Rocket rocket = rocketRepository.findById(dto.getRocketId())
                .orElseThrow(() -> new EntityNotFoundException("Rocket not found with id: " + dto.getRocketId()));

        // Validate business rules
        validateMissionConstraints(pad, rocket, dto.getWindowStart(), dto.getWindowEnd(), null);

        // Create mission
        Mission mission = new Mission();
        mission.setCode(dto.getCode());
        mission.setWindowStart(dto.getWindowStart());
        mission.setWindowEnd(dto.getWindowEnd());
        mission.setStatus(dto.getStatus() != null ? dto.getStatus() : MissionStatus.PLANNED);
        mission.setPad(pad);
        mission.setRocket(rocket);

        mission = missionRepository.save(mission);
        return toDto(mission);
    }

    public MissionDto updateMission(Long id, MissionDto dto) {
        Mission mission = missionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Mission not found with id: " + id));

        // Check if code is being changed
        if (!mission.getCode().equals(dto.getCode()) && missionRepository.existsByCode(dto.getCode())) {
            throw new IllegalArgumentException("Mission already exists with code: " + dto.getCode());
        }

        // Validate window
        if (!TimeOverlapUtil.isValidWindow(dto.getWindowStart(), dto.getWindowEnd())) {
            throw new IllegalArgumentException("Invalid window: end must be after start");
        }

        // Get entities
        Pad pad = padRepository.findById(dto.getPadId())
                .orElseThrow(() -> new EntityNotFoundException("Pad not found with id: " + dto.getPadId()));
        Rocket rocket = rocketRepository.findById(dto.getRocketId())
                .orElseThrow(() -> new EntityNotFoundException("Rocket not found with id: " + dto.getRocketId()));

        // Validate business rules (excluding current mission from overlap check)
        validateMissionConstraints(pad, rocket, dto.getWindowStart(), dto.getWindowEnd(), id);

        // Update mission
        mission.setCode(dto.getCode());
        mission.setWindowStart(dto.getWindowStart());
        mission.setWindowEnd(dto.getWindowEnd());
        mission.setStatus(dto.getStatus());
        mission.setPad(pad);
        mission.setRocket(rocket);

        mission = missionRepository.save(mission);
        return toDto(mission);
    }

    public MissionDto updateMissionStatus(Long id, MissionStatus status) {
        Mission mission = missionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Mission not found with id: " + id));

        mission.setStatus(status);
        mission = missionRepository.save(mission);
        return toDto(mission);
    }

    public MissionDto attachPayloads(Long missionId, List<Long> satelliteIds) {
        Mission mission = missionRepository.findByIdWithPayloads(missionId)
                .orElseThrow(() -> new EntityNotFoundException("Mission not found with id: " + missionId));

        List<Satellite> satellites = satelliteRepository.findByIds(satelliteIds);
        if (satellites.size() != satelliteIds.size()) {
            throw new EntityNotFoundException("One or more satellites not found");
        }

        // Check for duplicates
        for (Satellite satellite : satellites) {
            if (payloadRepository.existsByMissionIdAndSatelliteId(missionId, satellite.getId())) {
                throw new IllegalArgumentException("Satellite " + satellite.getName() + " is already attached to this mission");
            }
        }

        // Calculate total mass including existing and new payloads
        double existingMass = mission.getTotalPayloadMass();
        double newMass = CapacityUtils.calculateTotalMass(satellites);
        double totalMass = existingMass + newMass;

        // Check capacity constraints
        OrbitType primaryOrbit = satellites.isEmpty() ? mission.getPrimaryOrbitType() : satellites.get(0).getOrbitType();
        if (!CapacityUtils.doesMassFitCapacity(totalMass, mission.getRocket(), primaryOrbit)) {
            throw new IllegalArgumentException(
                    String.format("Total payload mass (%.2f kg) exceeds rocket capacity for %s orbit",
                            totalMass, primaryOrbit)
            );
        }

        // Check volume constraints
        double totalVolume = totalMass * 0.002; // Using the simplified proxy
        if (!CapacityUtils.doesVolumeFitFairing(totalVolume, mission.getRocket())) {
            throw new IllegalArgumentException(
                    String.format("Total payload volume (%.2f m³) exceeds fairing capacity", totalVolume)
            );
        }

        // Attach satellites
        // Attach satellites
        for (Satellite satellite : satellites) {
            MissionPayload payload = new MissionPayload();
            payload.setMission(mission);
            payload.setSatellite(satellite);

            // ✅ INSERT THESE 2 LINES HERE (THE FIX)
            payload.setMassKg(satellite.getMassKg());          // Ensure massKg is not null
            // payload.setSlotNotes("Optional default note");   // If you want default notes

            payloadRepository.save(payload);
        }


        return getMissionById(missionId);
    }

    public void deleteMission(Long id) {
        if (!missionRepository.existsById(id)) {
            throw new EntityNotFoundException("Mission not found with id: " + id);
        }
        missionRepository.deleteById(id);
    }

    private void validateMissionConstraints(Pad pad, Rocket rocket,
                                            LocalDateTime windowStart, LocalDateTime windowEnd,
                                            Long excludeMissionId) {
        // Check pad status
        if (pad.getStatus() == PadStatus.MAINTENANCE) {
            throw new IllegalArgumentException("Cannot schedule mission on pad in MAINTENANCE status");
        }

        // Check rocket status
        if (rocket.getStatus() != RocketStatus.READY) {
            throw new IllegalArgumentException("Rocket must be in READY status for scheduling");
        }

        // Check pad availability (no overlapping missions)
        Long padOverlaps = padRepository.countOverlappingMissions(
                pad.getId(), windowStart, windowEnd, excludeMissionId
        );
        if (padOverlaps > 0) {
            throw new IllegalArgumentException(
                    "Pad " + pad.getCode() + " has conflicting missions in the requested window"
            );
        }

        // Check rocket availability (no overlapping missions)
        Long rocketOverlaps = rocketRepository.countOverlappingMissions(
                rocket.getId(), windowStart, windowEnd, excludeMissionId
        );
        if (rocketOverlaps > 0) {
            throw new IllegalArgumentException(
                    "Rocket " + rocket.getName() + " has conflicting missions in the requested window"
            );
        }
    }

    private MissionDto toDto(Mission mission) {
        return MissionDto.builder()
                .id(mission.getId())
                .code(mission.getCode())
                .windowStart(mission.getWindowStart())
                .windowEnd(mission.getWindowEnd())
                .status(mission.getStatus())
                .padId(mission.getPad() != null ? mission.getPad().getId() : null)
                .padCode(mission.getPad() != null ? mission.getPad().getCode() : null)
                .rocketId(mission.getRocket() != null ? mission.getRocket().getId() : null)
                .rocketName(mission.getRocket() != null ? mission.getRocket().getName() : null)
                .totalPayloadMass(mission.getTotalPayloadMass())
                .primaryOrbitType(mission.getPrimaryOrbitType())
                .createdDate(mission.getCreatedDate())
                .lastModifiedDate(mission.getLastModifiedDate())
                .build();
    }

    private MissionDto toDtoWithPayloads(Mission mission) {
        MissionDto dto = toDto(mission);
        List<MissionPayloadDto> payloadDtos = mission.getMissionPayloads().stream()
                .map(this::toPayloadDto)
                .collect(Collectors.toList());
        dto.setPayloads(payloadDtos);
        return dto;
    }

    private MissionPayloadDto toPayloadDto(MissionPayload payload) {
        return MissionPayloadDto.builder()
                .id(payload.getId())
                .missionId(payload.getMission().getId())
                .missionCode(payload.getMission().getCode())
                .satelliteId(payload.getSatellite().getId())
                .satelliteName(payload.getSatellite().getName())
                .satelliteMassKg(payload.getSatellite().getMassKg())
                .slotNotes(payload.getSlotNotes())
                .createdDate(payload.getCreatedDate())
                .build();
    }
}