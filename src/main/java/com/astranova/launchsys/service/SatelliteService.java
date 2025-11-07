package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.SatelliteDto;
import com.astranova.launchsys.model.OrbitType;
import com.astranova.launchsys.model.Satellite;
import com.astranova.launchsys.repository.SatelliteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SatelliteService {

    private final SatelliteRepository satelliteRepository;

    @Transactional(readOnly = true)
    public Page<SatelliteDto> getAllSatellites(Pageable pageable) {
        return satelliteRepository.findAll(pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<SatelliteDto> searchSatellites(String search, Pageable pageable) {
        return satelliteRepository.searchByNameOrCustomer(search, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public List<SatelliteDto> getSatellitesByOrbitType(OrbitType orbitType) {
        return satelliteRepository.findByOrbitType(orbitType).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SatelliteDto> getSatellitesByCustomer(String customer) {
        return satelliteRepository.findByCustomer(customer).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SatelliteDto getSatelliteById(Long id) {
        Satellite satellite = satelliteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Satellite not found with id: " + id));
        return toDto(satellite);
    }

    @Transactional(readOnly = true)
    public List<SatelliteDto> getAvailableSatellites() {
        return satelliteRepository.findAvailableSatellites().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SatelliteDto> getSatellitesByIds(List<Long> ids) {
        return satelliteRepository.findByIds(ids).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public SatelliteDto createSatellite(SatelliteDto dto) {
        Satellite satellite = new Satellite();
        satellite.setName(dto.getName());
        satellite.setCustomer(dto.getCustomer());
        satellite.setMassKg(dto.getMassKg());
        satellite.setOrbitType(dto.getOrbitType());
        // code will be auto-generated in @PrePersist if dto/code not provided
        satellite = satelliteRepository.save(satellite);
        return toDto(satellite);
    }

    public SatelliteDto updateSatellite(Long id, SatelliteDto dto) {
        Satellite satellite = satelliteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Satellite not found with id: " + id));

        satellite.setName(dto.getName());
        satellite.setCustomer(dto.getCustomer());
        satellite.setMassKg(dto.getMassKg());
        satellite.setOrbitType(dto.getOrbitType());
        // keep existing code unless you add a DTO field to change it

        satellite = satelliteRepository.save(satellite);
        return toDto(satellite);
    }

    public void deleteSatellite(Long id) {
        if (!satelliteRepository.existsById(id)) {
            throw new EntityNotFoundException("Satellite not found with id: " + id);
        }
        satelliteRepository.deleteById(id);
    }

    private SatelliteDto toDto(Satellite satellite) {
        return SatelliteDto.builder()
                .id(satellite.getId())
                .name(satellite.getName())
                .customer(satellite.getCustomer())
                .massKg(satellite.getMassKg())
                .orbitType(satellite.getOrbitType())
                .createdDate(satellite.getCreatedDate())
                .lastModifiedDate(satellite.getLastModifiedDate())
                .build();
    }
}
