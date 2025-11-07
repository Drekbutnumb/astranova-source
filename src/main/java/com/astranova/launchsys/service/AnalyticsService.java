package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.KpisDto;
import com.astranova.launchsys.dto.MonthLaunchesDto;
import com.astranova.launchsys.dto.NamedValueDto;
import com.astranova.launchsys.model.Mission;
import com.astranova.launchsys.model.MissionStatus;
import com.astranova.launchsys.model.PadStatus;
import com.astranova.launchsys.model.RocketStatus;
import com.astranova.launchsys.repository.MissionRepository;
import com.astranova.launchsys.repository.PadRepository;
import com.astranova.launchsys.repository.RocketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final MissionRepository missionRepository;
    private final PadRepository padRepository;
    private final RocketRepository rocketRepository;

    public KpisDto getKpis() {
        KpisDto kpis = new KpisDto();


        kpis.setScheduled(missionRepository.countByStatus(MissionStatus.SCHEDULED));
        kpis.setPending(missionRepository.countByStatus(MissionStatus.PLANNED));
        kpis.setCompleted(missionRepository.countByStatus(MissionStatus.SUCCESS));
        kpis.setDelayed(missionRepository.countByStatus(MissionStatus.SCRUBBED));


        kpis.setUpcomingWindows(missionRepository.countUpcoming());


        kpis.setPadsActive(padRepository.countByStatus(PadStatus.ACTIVE));
        kpis.setPadsMaintenance(padRepository.countByStatus(PadStatus.MAINTENANCE));


        kpis.setRocketsReady(rocketRepository.countByStatus(RocketStatus.READY));
        kpis.setRocketsIntegration(rocketRepository.countByStatus(RocketStatus.INTEGRATION));

        kpis.setConflicts(calculateConflicts());

        return kpis;
    }

    private long calculateConflicts() {
        List<Mission> missions = missionRepository.findAllWithPadAndRocket();


        Map<Long, List<Mission>> missionsByPad = missions.stream()
                .filter(m -> m.getPad() != null && m.getWindowStart() != null && m.getWindowEnd() != null)
                .collect(Collectors.groupingBy(m -> m.getPad().getId()));

        long totalConflicts = 0;

        for (List<Mission> padMissions : missionsByPad.values()) {

            padMissions.sort(Comparator.comparing(Mission::getWindowStart));


            for (int i = 0; i < padMissions.size() - 1; i++) {
                Mission a = padMissions.get(i);
                Mission b = padMissions.get(i + 1);


                if (a.getWindowEnd().isAfter(b.getWindowStart())) {
                    totalConflicts++;
                }
            }
        }

        return totalConflicts;
    }

    public List<NamedValueDto> getUtilization() {
        List<Mission> missions = missionRepository.findAllWithPadAndRocket();

        int currentYear = LocalDateTime.now().getYear();


        Map<Integer, List<Double>> utilizationByMonth = new HashMap<>();
        for (int i = 1; i <= 12; i++) {
            utilizationByMonth.put(i, new ArrayList<>());
        }

        for (Mission mission : missions) {
            if (mission.getWindowStart() == null || mission.getRocket() == null) continue;

            LocalDateTime startDate = mission.getWindowStart();
            if (startDate.getYear() != currentYear) continue;


            Double payloadKg = getMissionPayloadMassKg(mission);
            if (payloadKg == null || payloadKg <= 0) continue;

            Double capacityKg = getCapacity(mission.getRocket());
            if (capacityKg == null || capacityKg <= 0) continue;

            double utilization = (payloadKg / capacityKg) * 100.0;

            utilization = Math.max(0.0, Math.min(100.0, utilization));

            utilizationByMonth.get(startDate.getMonthValue()).add(utilization);
        }


        List<NamedValueDto> result = new ArrayList<>();
        for (int i = 1; i <= 12; i++) {
            String monthName = java.time.Month.of(i).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            List<Double> values = utilizationByMonth.get(i);

            int avgValue = 0;
            if (!values.isEmpty()) {
                double sum = values.stream().mapToDouble(Double::doubleValue).sum();
                avgValue = (int) Math.round(sum / values.size());
            }

            result.add(new NamedValueDto(monthName, avgValue));
        }

        return result;
    }


    private Double getMissionPayloadMassKg(Mission mission) {
        try {

            try {
                var m = mission.getClass().getMethod("getTotalPayloadMassKg");
                Object val = m.invoke(mission);
                if (val instanceof Number) {
                    double v = ((Number) val).doubleValue();
                    if (v > 0) return v;
                }
            } catch (NoSuchMethodException ignore) {

            }


            try {
                var mpField = mission.getClass().getDeclaredField("missionPayloads");
                mpField.setAccessible(true);
                Object listObj = mpField.get(mission);
                if (listObj instanceof Iterable<?> iterable) {
                    double sum = 0.0;
                    for (Object mp : iterable) {
                        if (mp == null) continue;
                        var satGetter = mp.getClass().getMethod("getSatellite");
                        Object sat = satGetter.invoke(mp);
                        if (sat == null) continue;


                        try {
                            var massGetter = sat.getClass().getMethod("getMassKg");
                            Object mass = massGetter.invoke(sat);
                            if (mass instanceof Number) sum += ((Number) mass).doubleValue();
                        } catch (NoSuchMethodException e1) {

                            try {
                                var massField = sat.getClass().getDeclaredField("massKg");
                                massField.setAccessible(true);
                                Object mass = massField.get(sat);
                                if (mass instanceof Number) sum += ((Number) mass).doubleValue();
                            } catch (NoSuchFieldException ignored2) {

                            }
                        }
                    }
                    if (sum > 0) return sum;
                }
            } catch (Exception ignore) {

            }


            try {
                var getter = mission.getClass().getMethod("getPayloadMass");
                Object val = getter.invoke(mission);
                if (val instanceof Number) {
                    double v = ((Number) val).doubleValue();
                    if (v > 0) return v;
                }
            } catch (NoSuchMethodException ignore) {

                try {
                    var field = mission.getClass().getDeclaredField("payloadMass");
                    field.setAccessible(true);
                    Object val = field.get(mission);
                    if (val instanceof Number) {
                        double v = ((Number) val).doubleValue();
                        if (v > 0) return v;
                    }
                } catch (Exception ignored2) {}
            }
        } catch (Exception e) {

        }
        return null;
    }


    private Double getCapacity(Object rocket) {
        try {

            try {
                var field = rocket.getClass().getDeclaredField("maxPayloadLEO");
                field.setAccessible(true);
                Object value = field.get(rocket);
                return value != null ? ((Number) value).doubleValue() : null;
            } catch (NoSuchFieldException e1) {

                try {
                    var field = rocket.getClass().getDeclaredField("capacity");
                    field.setAccessible(true);
                    Object value = field.get(rocket);
                    return value != null ? ((Number) value).doubleValue() : null;
                } catch (NoSuchFieldException e2) {

                    var field = rocket.getClass().getDeclaredField("maxPayloadKg");
                    field.setAccessible(true);
                    Object value = field.get(rocket);
                    return value != null ? ((Number) value).doubleValue() : null;
                }
            }
        } catch (Exception e) {
            return null;
        }
    }

    public List<MonthLaunchesDto> getLaunchCadence() {
        List<Mission> missions = missionRepository.findAll();
        int currentYear = LocalDateTime.now().getYear();

        Map<Integer, Integer> launchesByMonth = new HashMap<>();
        for (int i = 1; i <= 12; i++) launchesByMonth.put(i, 0);

        for (Mission mission : missions) {
            if (mission.getWindowStart() == null) continue;
            LocalDateTime startDate = mission.getWindowStart();
            if (startDate.getYear() != currentYear) continue;
            int month = startDate.getMonthValue();
            launchesByMonth.merge(month, 1, Integer::sum);
        }

        List<MonthLaunchesDto> result = new ArrayList<>();
        for (int i = 1; i <= 12; i++) {
            String monthName = java.time.Month.of(i).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            result.add(new MonthLaunchesDto(monthName, launchesByMonth.get(i)));
        }
        return result;
    }

    public List<NamedValueDto> getStatusDistribution() {
        List<Mission> missions = missionRepository.findAll();

        Map<MissionStatus, Long> statusCounts = missions.stream()
                .filter(m -> m.getStatus() != null)
                .collect(Collectors.groupingBy(Mission::getStatus, Collectors.counting()));

        return statusCounts.entrySet().stream()
                .map(e -> new NamedValueDto(e.getKey().name(), e.getValue().intValue()))
                .collect(Collectors.toList());
    }
}
