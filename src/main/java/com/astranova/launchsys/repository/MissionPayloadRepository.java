package com.astranova.launchsys.repository;

import com.astranova.launchsys.model.MissionPayload;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MissionPayloadRepository extends JpaRepository<MissionPayload, Long> {

    List<MissionPayload> findByMissionId(Long missionId);

    List<MissionPayload> findBySatelliteId(Long satelliteId);

    @Query("SELECT mp FROM MissionPayload mp WHERE mp.mission.id = :missionId " +
            "AND mp.satellite.id = :satelliteId")
    Optional<MissionPayload> findByMissionIdAndSatelliteId(@Param("missionId") Long missionId,
                                                           @Param("satelliteId") Long satelliteId);

    boolean existsByMissionIdAndSatelliteId(Long missionId, Long satelliteId);

    @Query("SELECT SUM(mp.satellite.massKg) FROM MissionPayload mp WHERE mp.mission.id = :missionId")
    Double getTotalPayloadMassForMission(@Param("missionId") Long missionId);

    void deleteByMissionId(Long missionId);
}
