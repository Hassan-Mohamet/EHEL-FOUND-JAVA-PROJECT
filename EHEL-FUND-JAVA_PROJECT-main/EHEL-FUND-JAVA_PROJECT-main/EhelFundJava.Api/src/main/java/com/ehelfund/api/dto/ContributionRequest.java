package com.ehelfund.api.dto;

import com.ehelfund.api.enums.ContributionStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ContributionRequest {

    @NotNull(message = "Member ID is required")
    private Long memberId;

    @NotNull(message = "Contribution amount is required")
    @DecimalMin(
            value = "0.01",
            message = "Contribution amount must be greater than zero"
    )
    private BigDecimal amount;

    @NotNull(message = "Contribution month is required")
    @Min(value = 1, message = "Contribution month must be between 1 and 12")
    @Max(value = 12, message = "Contribution month must be between 1 and 12")
    private Integer month;

    @NotNull(message = "Contribution year is required")
    @Min(value = 2000, message = "Contribution year must be 2000 or later")
    private Integer year;

    private LocalDate paymentDate;

    @NotNull(message = "Contribution status is required")
    private ContributionStatus status;

    public ContributionRequest() {
    }

    public Long getMemberId() {
        return memberId;
    }

    public void setMemberId(Long memberId) {
        this.memberId = memberId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public Integer getMonth() {
        return month;
    }

    public void setMonth(Integer month) {
        this.month = month;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public ContributionStatus getStatus() {
        return status;
    }

    public void setStatus(ContributionStatus status) {
        this.status = status;
    }
}