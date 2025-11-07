package com.astranova.launchsys.dto;

import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class AttachPayloadsRequest {
    @JsonSetter(value = "satelliteIds", nulls = Nulls.AS_EMPTY)
    private List<Long> satelliteIds = new ArrayList<>();

    // Allow { "satelliteId": 5 } by wrapping it into a one-item list
    @JsonSetter("satelliteId")
    public void setSatelliteId(Long id) {
        this.satelliteIds = new ArrayList<>();
        if (id != null) this.satelliteIds.add(id);
    }
}
