package com.astranova.launchsys.util;

import com.astranova.launchsys.model.OrbitType;
import com.astranova.launchsys.model.Rocket;
import com.astranova.launchsys.model.Satellite;

import java.util.List;

public class CapacityUtils {

    // Approximate volume factor: 0.002 m³ per kg (simplified proxy)
    private static final double VOLUME_FACTOR_PER_KG = 0.002;

    /**
     * Calculates the total mass of satellites.
     */
    public static double calculateTotalMass(List<Satellite> satellites) {
        if (satellites == null || satellites.isEmpty()) {
            return 0.0;
        }
        return satellites.stream()
                .mapToDouble(Satellite::getMassKg)
                .sum();
    }

    /**
     * Calculates the approximate total volume of satellites using simplified proxy.
     */
    public static double calculateApproximateVolume(List<Satellite> satellites) {
        return calculateTotalMass(satellites) * VOLUME_FACTOR_PER_KG;
    }

    /**
     * Checks if the satellite mass fits within rocket capacity for given orbit.
     */
    public static boolean doesMassFitCapacity(double totalMass, Rocket rocket, OrbitType orbitType) {
        if (rocket == null || orbitType == null) {
            return false;
        }
        double capacity = rocket.getCapacityForOrbit(orbitType);
        return totalMass <= capacity;
    }

    /**
     * Checks if the satellite volume fits within rocket fairing.
     */
    public static boolean doesVolumeFitFairing(double totalVolume, Rocket rocket) {
        if (rocket == null) {
            return false;
        }
        return totalVolume <= rocket.getFairingVolumeM3();
    }

    /**
     * Validates both mass and volume constraints.
     */
    public static boolean validateCapacity(List<Satellite> satellites, Rocket rocket, OrbitType orbitType) {
        double totalMass = calculateTotalMass(satellites);
        double totalVolume = calculateApproximateVolume(satellites);

        return doesMassFitCapacity(totalMass, rocket, orbitType) &&
                doesVolumeFitFairing(totalVolume, rocket);
    }

    /**
     * Calculates the payload utilization percentage (0-100).
     */
    public static double calculateUtilizationPercentage(double totalMass, Rocket rocket, OrbitType orbitType) {
        if (rocket == null || orbitType == null || totalMass <= 0) {
            return 0.0;
        }
        double capacity = rocket.getCapacityForOrbit(orbitType);
        if (capacity <= 0) {
            return 0.0;
        }
        return Math.min(100.0, (totalMass / capacity) * 100);
    }

    /**
     * Calculates remaining capacity for additional payload.
     */
    public static double getRemainingCapacity(double currentMass, Rocket rocket, OrbitType orbitType) {
        if (rocket == null || orbitType == null) {
            return 0.0;
        }
        double capacity = rocket.getCapacityForOrbit(orbitType);
        return Math.max(0.0, capacity - currentMass);
    }

    /**
     * Calculates remaining fairing volume.
     */
    public static double getRemainingVolume(double currentVolume, Rocket rocket) {
        if (rocket == null) {
            return 0.0;
        }
        return Math.max(0.0, rocket.getFairingVolumeM3() - currentVolume);
    }
}