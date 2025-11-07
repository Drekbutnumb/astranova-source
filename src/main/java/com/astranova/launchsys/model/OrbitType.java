package com.astranova.launchsys.model;

public enum OrbitType {
    LEO, MEO, GEO, SSO, GTO;

    @com.fasterxml.jackson.annotation.JsonCreator
    public static OrbitType from(String value) {
        if (value == null) return null;
        return OrbitType.valueOf(value.trim().toUpperCase());
    }
}
