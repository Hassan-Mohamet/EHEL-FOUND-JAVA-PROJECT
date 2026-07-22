package com.ehelfund.api.dto;

import com.ehelfund.api.enums.RequestStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class EmergencyRequestRequest {

    @NotNull(message = "Member ID is required")
    private Long memberId;

    @NotNull(message = "Requested amount is required")
    @DecimalMin(
            value = "0.01",
            message = "Requested amount must be greater than zero"
    )
    private BigDecimal amount;

    @NotBlank(message = "Request reason is required")
    @Size(
            max = 1000,
            message = "Reason cannot exceed 1000 characters"
    )
    private String reason;

    private LocalDate requestDate;

    @NotNull(message = "Request status is required")
    private RequestStatus status;

    public EmergencyRequestRequest() {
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

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public LocalDate getRequestDate() {
        return requestDate;
    }

    public void setRequestDate(LocalDate requestDate) {
        this.requestDate = requestDate;
    }

    public RequestStatus getStatus() {
        return status;
    }

    public void setStatus(RequestStatus status) {
        this.status = status;
    }
}