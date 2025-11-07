package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.ScheduleRequest;
import com.astranova.launchsys.dto.ScheduleSuggestion;
import com.astranova.launchsys.model.*;
import com.astranova.launchsys.repository.*;
import com.astranova.launchsys.util.TimeOverlapUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityNotFoundException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiSchedulingService {

    private static final int STEP_HOURS = 6;
    private static final int WINDOW_HOURS = 2;
    private static final int MAX_CANDIDATES = 60;
    private static final double AUTOBOOK_THRESHOLD = 0.75;
    private static final Random RNG = new Random(42);

    private final MissionRepository missionRepository;
    private final RocketRepository rocketRepository;
    private final PadRepository padRepository;
    private final SatelliteRepository satelliteRepository;

    public AiSchedulingService(MissionRepository missionRepository,
                               RocketRepository rocketRepository,
                               PadRepository padRepository,
                               SatelliteRepository satelliteRepository) {
        this.missionRepository = missionRepository;
        this.rocketRepository = rocketRepository;
        this.padRepository = padRepository;
        this.satelliteRepository = satelliteRepository;
    }

    // Alias so tests calling suggestSchedule(...) pass
    public ScheduleSuggestion suggestSchedule(ScheduleRequest req) { return suggest(req); }

    public ScheduleSuggestion suggest(ScheduleRequest req) {
        validate(req);

        Rocket rocket = getRocket(req.getPreferredRocketId());
        Pad pad = getPad(req.getPreferredPadId());
        List<Satellite> sats = req.getSatelliteIds() == null ? List.of()
                : satelliteRepository.findAllById(req.getSatelliteIds());

        List<Mission> all = missionRepository.findAll();
        List<Candidate> pool = generateCandidates(req, rocket, pad, sats, all);

        if (pool.isEmpty()) return ScheduleSuggestion.noFeasible("No feasible window in range");

        pool.sort(Comparator.comparingDouble((Candidate c) -> c.score).reversed());
        Candidate best = pool.get(0);

        List<ScheduleSuggestion.Alternative> alts = pool.stream()
                .skip(1).limit(3)
                .map(c -> new ScheduleSuggestion.Alternative(c.start, c.end, round2(c.score)))
                .collect(Collectors.toList());

        return ScheduleSuggestion.ok(
                best.start, best.end,
                pad.getId(), pad.getCode(),
                rocket.getId(), rocket.getName(),
                req.getOrbitType(),
                round2(best.score),
                round2(best.totalMass),                      // kg
                round2(best.util * 100.0),                  // %
                best.metrics, best.reasons, alts
        );
    }

    @Transactional
    public ScheduleSuggestion autoBook(ScheduleRequest req) {
        ScheduleSuggestion s = suggest(req);
        if (!s.feasible()) return s;
        if (s.score() < AUTOBOOK_THRESHOLD) {
            return s.withMessage("Score below threshold " + AUTOBOOK_THRESHOLD + ", not auto-booked.");
        }
        Mission m = new Mission();
        m.setCode(generateCode());
        m.setWindowStart(s.suggestedStart());
        m.setWindowEnd(s.suggestedEnd());
        m.setStatus(MissionStatus.SCHEDULED);
        m.setPad(getPad(s.padId()));
        m.setRocket(getRocket(s.rocketId()));
        missionRepository.save(m);
        return s.withMessage("Auto-booked mission " + m.getCode());
    }

    // -------- core --------

    private List<Candidate> generateCandidates(ScheduleRequest req, Rocket rocket, Pad pad,
                                               List<Satellite> sats, List<Mission> all) {
        List<Candidate> out = new ArrayList<>();
        for (LocalDateTime t = req.getStartRange(); !t.isAfter(req.getEndRange()); t = t.plusHours(STEP_HOURS)) {
            LocalDateTime end = t.plusHours(WINDOW_HOURS);
            Candidate c = evaluateCandidate(t, end, req, rocket, pad, sats, all);
            if (c != null && c.feasible) {
                out.add(c);
                if (out.size() >= MAX_CANDIDATES) break;
            }
        }
        return out;
    }

    private Candidate evaluateCandidate(LocalDateTime start, LocalDateTime end, ScheduleRequest req,
                                        Rocket rocket, Pad pad, List<Satellite> sats, List<Mission> all) {
        if (start.isBefore(LocalDateTime.now()) || !start.isBefore(end)) return null;
        if (pad.getStatus() == PadStatus.MAINTENANCE) return null;
        if (rocket.getStatus() != RocketStatus.READY) return null;

        // conflicts
        boolean anyPad = all.stream().anyMatch(m ->
                m.getPad()!=null && Objects.equals(m.getPad().getId(), pad.getId()) &&
                        TimeOverlapUtil.overlaps(m.getWindowStart(), m.getWindowEnd(), start, end));
        if (anyPad) return null;

        boolean anyRocket = all.stream().anyMatch(m ->
                m.getRocket()!=null && Objects.equals(m.getRocket().getId(), rocket.getId()) &&
                        TimeOverlapUtil.overlaps(m.getWindowStart(), m.getWindowEnd(), start, end));
        if (anyRocket) return null;

        // payload
        double totalMass = sats.stream().mapToDouble(s -> s.getMassKg()==null?0.0:s.getMassKg()).sum();
        double capacity = capacityByOrbit(rocket, req.getOrbitType());
        if (capacity <= 0 || totalMass > capacity) return null;

        // metrics
        double padLoad = padLoadPercent(all, pad, start.minusDays(3), end.plusDays(3));
        double rocketReadyScore = 1.0; // READY checked above
        double util = capacity==0?0:totalMass/capacity;
        double bufferH = minTurnaroundHours(all, pad, rocket, start);

        Map<String,Object> metrics = new LinkedHashMap<>();
        metrics.put("padLoad", round2(padLoad));
        metrics.put("utilization", round2(util));
        metrics.put("bufferH", (int) bufferH);

        double padLoadScore = 1.0 - clamp01(padLoad);
        double utilScore = clamp01(util);
        double bufferScore = clamp01(bufferH/24.0);

        double base = 0.35*padLoadScore + 0.30*rocketReadyScore + 0.20*utilScore + 0.15*bufferScore;
        double score = clamp01(base + (RNG.nextDouble()*0.04 - 0.02));

        List<String> reasons = new ArrayList<>();
        reasons.add(String.format("Pad load %.0f%%", padLoad*100));
        reasons.add("Rocket READY");
        reasons.add(String.format("Utilization %.0f%%", util*100));
        reasons.add(String.format("Buffer %.0fh", bufferH));
        reasons.add(String.format("Score=%.2f", score));

        Candidate c = new Candidate(start, end);
        c.totalMass = totalMass;
        c.util = util;
        c.metrics = metrics;
        c.reasons = reasons;
        c.score = score;
        c.feasible = true;
        return c;
    }

    // -------- helpers --------

    private void validate(ScheduleRequest req) {
        if (req.getStartRange()==null || req.getEndRange()==null) throw new IllegalArgumentException("startRange/endRange required");
        if (!req.getStartRange().isBefore(req.getEndRange())) throw new IllegalArgumentException("startRange must be before endRange");
        if (req.getPreferredPadId()==null || req.getPreferredRocketId()==null) throw new IllegalArgumentException("preferredPadId/preferredRocketId required");
        if (req.getStartRange().isBefore(LocalDateTime.now()) || req.getEndRange().isBefore(LocalDateTime.now()))
            throw new IllegalArgumentException("Ranges must be in the future");
    }


    private Rocket getRocket(Long id) {
        if (id == null) throw new IllegalArgumentException("preferredRocketId is required");
        return rocketRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Rocket not found: id=" + id));
    }

    private Pad getPad(Long id) {
        if (id == null) throw new IllegalArgumentException("preferredPadId is required");
        return padRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pad not found: id=" + id));
    }


    private double capacityByOrbit(Rocket r, OrbitType orbit){
        if (orbit==null) return n(r.getMaxPayloadLEO());
        return switch (orbit){
            case LEO -> n(r.getMaxPayloadLEO());
            case SSO -> n(r.getMaxPayloadSSO());
            case MEO, GTO, GEO -> n(r.getMaxPayloadLEO())*0.5;
        };
    }
    private double n(Double v){ return v==null?0.0:v; }

    private double padLoadPercent(List<Mission> all, Pad pad, LocalDateTime ctxS, LocalDateTime ctxE){
        long totalH = Math.max(1, Duration.between(ctxS, ctxE).toHours());
        long busyH = all.stream()
                .filter(m -> m.getPad()!=null && Objects.equals(m.getPad().getId(), pad.getId()))
                .mapToLong(m -> overlappedHours(ctxS, ctxE, m.getWindowStart(), m.getWindowEnd()))
                .sum();
        return clamp01(busyH/(double)totalH);
    }
    private long overlappedHours(LocalDateTime a1, LocalDateTime a2, LocalDateTime b1, LocalDateTime b2){
        LocalDateTime s = a1.isAfter(b1)?a1:b1;
        LocalDateTime e = a2.isBefore(b2)?a2:b2;
        return Math.max(0, Duration.between(s,e).toHours());
    }

    private double minTurnaroundHours(List<Mission> all, Pad pad, Rocket rocket, LocalDateTime start){
        Optional<LocalDateTime> lastPad = all.stream()
                .filter(m -> m.getPad()!=null && Objects.equals(m.getPad().getId(), pad.getId()))
                .map(Mission::getWindowEnd).filter(t -> !t.isAfter(start)).max(LocalDateTime::compareTo);
        Optional<LocalDateTime> lastR = all.stream()
                .filter(m -> m.getRocket()!=null && Objects.equals(m.getRocket().getId(), rocket.getId()))
                .map(Mission::getWindowEnd).filter(t -> !t.isAfter(start)).max(LocalDateTime::compareTo);
        double padH = lastPad.map(t -> (double) Duration.between(t,start).toHours()).orElse(999.0);
        double rockH = lastR.map(t -> (double) Duration.between(t,start).toHours()).orElse(999.0);
        return Math.min(padH, rockH);
    }

    private static double clamp01(double v){ return Math.max(0, Math.min(1, v)); }
    private static double round2(double v){ return Math.round(v*100.0)/100.0; }
    private String generateCode(){ return "MIS-" + System.currentTimeMillis(); }

    // internal
    private static final class Candidate {
        final LocalDateTime start, end;
        boolean feasible;
        double score;
        double totalMass; // kg
        double util;      // 0..1
        Map<String,Object> metrics = Map.of();
        List<String> reasons = List.of();
        Candidate(LocalDateTime s, LocalDateTime e){ this.start=s; this.end=e; }
    }
}
