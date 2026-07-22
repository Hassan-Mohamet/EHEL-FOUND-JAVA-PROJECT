package com.ehelfund.api.dto;

import java.math.BigDecimal;

public class SystemSettingsResponse {

    private BigDecimal defaultContribution;
    private Integer gracePeriodDays;
    private BigDecimal penaltyMultiplier;

    public SystemSettingsResponse() {
    }

    public SystemSettingsResponse(
            BigDecimal defaultContribution,
            Integer gracePeriodDays,
            BigDecimal penaltyMultiplier
    ) {
        this.defaultContribution = defaultContribution;
        this.gracePeriodDays = gracePeriodDays;
        this.penaltyMultiplier = penaltyMultiplier;
    }

    public BigDecimal getDefaultContribution() {
        return defaultContribution;
    }

    public void setDefaultContribution(
            BigDecimal defaultContribution
    ) {
        this.defaultContribution = defaultContribution;
    }

    public Integer getGracePeriodDays() {
        return gracePeriodDays;
    }

    public void setGracePeriodDays(
            Integer gracePeriodDays
    ) {
        this.gracePeriodDays = gracePeriodDays;
    }

    public BigDecimal getPenaltyMultiplier() {
        return penaltyMultiplier;
    }

    public void setPenaltyMultiplier(
            BigDecimal penaltyMultiplier
    ) {
        this.penaltyMultiplier = penaltyMultiplier;
    }
}