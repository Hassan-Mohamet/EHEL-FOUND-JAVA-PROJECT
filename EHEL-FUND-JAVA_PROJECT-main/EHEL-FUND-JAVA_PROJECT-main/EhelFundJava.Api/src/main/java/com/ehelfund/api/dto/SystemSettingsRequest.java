package com.ehelfund.api.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class SystemSettingsRequest {

    @NotNull(message = "Default contribution is required")
    @DecimalMin(
            value = "0.01",
            message = "Default contribution must be greater than zero"
    )
    private BigDecimal defaultContribution;

    @NotNull(message = "Grace period days are required")
    @Min(
            value = 0,
            message = "Grace period days must be zero or greater"
    )
    private Integer gracePeriodDays;

    @NotNull(message = "Penalty multiplier is required")
    @DecimalMin(
            value = "1.0",
            message = "Penalty multiplier must be at least 1"
    )
    private BigDecimal penaltyMultiplier;

    public SystemSettingsRequest() {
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