package com.astranova.launchsys.config;

import com.astranova.launchsys.model.*;
import com.astranova.launchsys.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Component
@Profile("demo")
@RequiredArgsConstructor
@Slf4j
public class Seeder implements org.springframework.boot.CommandLineRunner {

    private final LaunchSiteRepository launchSiteRepo;
    private final PadRepository padRepo;
    private final RocketRepository rocketRepo;
    private final SatelliteRepository satRepo;
    private final MissionRepository missionRepo;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("🌱 Seeding demo data...");

        // --- Launch Site (all required fields set) ---
        LaunchSite site = launchSiteRepo.findByCode("AN-LS")
                .orElseGet(() -> {
                    LaunchSite s = new LaunchSite();
                    s.setCode("AN-LS");
                    s.setName("AstraNova Cape");
                    s.setCountry("TN");
                    // REQUIRED by validation
                    s.setLocation("Medenine, Tunisia");
                    // Set if NOT NULL in schema
                    s.setPadsCount(0);
                    return launchSiteRepo.save(s);
                });

        // --- Pads (attach to site) ---
        Pad pad1 = padRepo.findByCode("PAD-1").orElseGet(() -> {
            Pad p = new Pad();
            p.setCode("PAD-1");
            p.setStatus(PadStatus.ACTIVE);
            p.setLaunchSite(site);
            return padRepo.save(p);
        });

        Pad pad2 = padRepo.findByCode("PAD-2").orElseGet(() -> {
            Pad p = new Pad();
            p.setCode("PAD-2");
            p.setStatus(PadStatus.ACTIVE);
            p.setLaunchSite(site);
            return padRepo.save(p);
        });

        // Keep derived counter in sync if your UI reads it
        site.setPadsCount(2);
        launchSiteRepo.save(site);

        // --- Rockets (set ALL required fields, including fairingVolumeM3) ---
        Rocket r1 = rocketRepo.findByName("AN-1 Alpha").orElseGet(() -> {
            Rocket r = new Rocket();
            r.setName("AN-1 Alpha");
            r.setStatus(RocketStatus.READY);
            r.setMaxPayloadLEO(1200.0);
            r.setMaxPayloadSSO(900.0);
            r.setFairingDiameterM(2.2);
            r.setFairingHeightM(5.5);
            r.setFairingVolumeM3(fairingVolume(2.2, 5.5)); // REQUIRED
            r.setHomeSite(site); // set if home_site_id is NOT NULL
            return rocketRepo.save(r);
        });

        Rocket r2 = rocketRepo.findByName("AN-2 Beta").orElseGet(() -> {
            Rocket r = new Rocket();
            r.setName("AN-2 Beta");
            r.setStatus(RocketStatus.INTEGRATION);
            r.setMaxPayloadLEO(1800.0);
            r.setMaxPayloadSSO(1300.0);
            r.setFairingDiameterM(2.5);
            r.setFairingHeightM(6.0);
            r.setFairingVolumeM3(fairingVolume(2.5, 6.0)); // REQUIRED
            r.setHomeSite(site);
            return rocketRepo.save(r);
        });

        // --- Satellites ---
        // --- Satellites (ALL required fields: name, customer, orbitType) ---
        Satellite s1 = satRepo.findByCode("SAT-LEO-01").orElseGet(() -> {
            Satellite s = new Satellite();
            s.setCode("SAT-LEO-01");
            s.setName("AstraCam-1");                 // ✅ required
            s.setCustomer("AstraNova Imaging");      // ✅ required
            s.setMassKg(180.0);
            s.setHeightM(1.2); s.setWidthM(0.9); s.setDepthM(0.8);
            s.setOrbitType(OrbitType.LEO);           // ✅ correct field (not targetOrbit)
            return satRepo.save(s);
        });

        Satellite s2 = satRepo.findByCode("SAT-SSO-02").orElseGet(() -> {
            Satellite s = new Satellite();
            s.setCode("SAT-SSO-02");
            s.setName("WeatherProbe-2");             // ✅ required
            s.setCustomer("MetOffice TN");           // ✅ required
            s.setMassKg(220.0);
            s.setHeightM(1.0); s.setWidthM(0.8); s.setDepthM(0.8);
            s.setOrbitType(OrbitType.SSO);           // ✅ correct field
            return satRepo.save(s);
        });

        Satellite s3 = satRepo.findByCode("SAT-LEO-03").orElseGet(() -> {
            Satellite s = new Satellite();
            s.setCode("SAT-LEO-03");
            s.setName("IoTLink-3");                  // ✅ required
            s.setCustomer("TunisTel IoT");           // ✅ required
            s.setMassKg(120.0);
            s.setHeightM(0.9); s.setWidthM(0.7); s.setDepthM(0.6);
            s.setOrbitType(OrbitType.LEO);           // ✅ correct field
            return satRepo.save(s);
        });


        // --- Missions (future windows to satisfy @Future validations) ---
        LocalDateTime base = LocalDateTime.now()
                .plusDays(10)
                .withHour(10).withMinute(0).withSecond(0).withNano(0);

        createMissionIfAbsent("MISSION-2025-001", base, base.plusDays(2), pad1, r1, MissionStatus.PLANNED);
        createMissionIfAbsent("MISSION-2025-002", base.plusHours(24), base.plusDays(3), pad1, r1, MissionStatus.PLANNED);
        createMissionIfAbsent("MISSION-2025-003", base.plusDays(5), base.plusDays(6), pad2, r2, MissionStatus.PLANNED);

        log.info("✅ Demo seed complete.");
    }

    private void createMissionIfAbsent(String code, LocalDateTime start, LocalDateTime end,
                                       Pad pad, Rocket rocket, MissionStatus status) {
        Optional<Mission> existing = missionRepo.findByCode(code);
        if (existing.isPresent()) return;

        Mission m = new Mission();
        m.setCode(code);
        m.setWindowStart(start); // must be in the future per validation
        m.setWindowEnd(end);     // must be after start and in the future
        m.setStatus(status);
        m.setPad(pad);
        m.setRocket(rocket);
        missionRepo.save(m);
        log.info("➕ Mission seeded: {}  [{} → {}]  pad={} rocket={}", code, start, end, pad.getCode(), rocket.getName());
    }

    /** Cylinder approximation of fairing volume in m^3: V = π * (d/2)^2 * h */
    private double fairingVolume(double diameterM, double heightM) {
        double radius = diameterM / 2.0;
        return Math.PI * radius * radius * heightM;
    }
}
