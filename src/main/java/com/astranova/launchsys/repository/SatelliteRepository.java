package com.astranova.launchsys.repository;

import com.astranova.launchsys.model.OrbitType;
import com.astranova.launchsys.model.Satellite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SatelliteRepository extends JpaRepository<Satellite, Long> {

    List<Satellite> findByCustomer(String customer);
    Optional<Satellite> findByCode(String code);

    List<Satellite> findByOrbitType(OrbitType orbitType);

    Page<Satellite> findByCustomer(String customer, Pageable pageable);

    @Query("SELECT s FROM Satellite s WHERE LOWER(s.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(s.customer) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Satellite> searchByNameOrCustomer(@Param("search") String search, Pageable pageable);

    @Query("SELECT s FROM Satellite s WHERE s.id IN :ids")
    List<Satellite> findByIds(@Param("ids") List<Long> ids);

    @Query("SELECT s FROM Satellite s LEFT JOIN s.missionPayloads mp " +
            "WHERE mp.mission IS NULL OR mp.mission.status NOT IN ('PLANNED', 'SCHEDULED')")
    List<Satellite> findAvailableSatellites();

    @Query("SELECT s FROM Satellite s WHERE s.orbitType = :orbitType " +
            "AND s.massKg <= :maxMass")
    List<Satellite> findByOrbitTypeAndMaxMass(@Param("orbitType") OrbitType orbitType,
                                              @Param("maxMass") Double maxMass);
}