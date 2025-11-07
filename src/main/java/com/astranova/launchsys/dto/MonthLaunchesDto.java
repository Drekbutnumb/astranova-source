package com.astranova.launchsys.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonthLaunchesDto {
    private String month;
    private Integer launches;
}
