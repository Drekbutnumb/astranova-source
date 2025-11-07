package com.astranova.launchsys.repository;

import com.astranova.launchsys.model.Rocket;
import com.astranova.launchsys.model.RocketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RocketRepository extends JpaRepository<Rocket, Long> {

    Optional<Rocket> findByName(String name);

    List<Rocket> findByStatus(RocketStatus status);

    Page<Rocket> findByStatus(RocketStatus status, Pageable pageable);

    List<Rocket> findByHomeSiteId(Long homeSiteId);

    @Query("SELECT r FROM Rocket r WHERE LOWER(r.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Rocket> searchByName(@Param("search") String search, Pageable pageable);

    @Query("SELECT COUNT(m) FROM Mission m WHERE m.rocket.id = :rocketId " +
            "AND m.windowStart < :windowEnd AND m.windowEnd > :windowStart " +
            "AND (:excludeMissionId IS NULL OR m.id != :excludeMissionId)")
    Long countOverlappingMissions(@Param("rocketId") Long rocketId,
                                  @Param("windowStart") LocalDateTime windowStart,
                                  @Param("windowEnd") LocalDateTime windowEnd,
                                  @Param("excludeMissionId") Long excludeMissionId);

    @Query("SELECT r FROM Rocket r WHERE r.status = 'READY' " +
            "AND NOT EXISTS (SELECT m FROM Mission m WHERE m.rocket = r " +
            "AND m.windowStart < :windowEnd AND m.windowEnd > :windowStart)")
    List<Rocket> findAvailableRocketsForWindow(@Param("windowStart") LocalDateTime windowStart,
                                               @Param("windowEnd") LocalDateTime windowEnd);

    @Query("SELECT r FROM Rocket r WHERE r.status = 'READY' " +
            "AND r.maxPayloadLEO >= :requiredCapacity")
    List<Rocket> findCapableRockets(@Param("requiredCapacity") Double requiredCapacity);


    long countByStatus(RocketStatus status);
}