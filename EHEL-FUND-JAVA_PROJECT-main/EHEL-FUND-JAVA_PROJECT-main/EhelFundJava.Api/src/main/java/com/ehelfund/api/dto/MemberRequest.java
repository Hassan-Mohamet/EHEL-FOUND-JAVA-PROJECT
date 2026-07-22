package com.ehelfund.api.dto;

import com.ehelfund.api.enums.Gender;
import com.ehelfund.api.enums.MemberStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class MemberRequest {

    @NotBlank(message = "Full name is required")
    @Size(
            max = 150,
            message = "Full name cannot exceed 150 characters"
    )
    @Pattern(
            regexp = "^[\\p{L}\\s.'-]+$",
            message = "Full name must contain letters only and cannot contain numbers"
    )
    private String fullName;

    @Size(
            max = 30,
            message = "Phone cannot exceed 30 characters"
    )
    private String phone;

    @NotBlank(message = "Clan is required")
    @Size(
            max = 100,
            message = "Clan cannot exceed 100 characters"
    )
    @Pattern(
            regexp = "^[\\p{L}\\s.'-]+$",
            message = "Clan must contain letters only and cannot contain numbers"
    )
    private String clan;

    @Size(
            max = 100,
            message = "Sub clan cannot exceed 100 characters"
    )
    @Pattern(
            regexp = "^$|^[\\p{L}\\s.'-]+$",
            message = "Sub clan must contain letters only and cannot contain numbers"
    )
    private String subClan;

    @NotNull(message = "Gender is required")
    private Gender gender;

    @Size(
            max = 255,
            message = "Address cannot exceed 255 characters"
    )
    @Pattern(
            regexp = "^$|^[\\p{L}\\s,.'/-]+$",
            message = "Address cannot contain numbers"
    )
    private String address;

    @NotNull(message = "Member status is required")
    private MemberStatus status;

    public MemberRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getClan() {
        return clan;
    }

    public void setClan(String clan) {
        this.clan = clan;
    }

    public String getSubClan() {
        return subClan;
    }

    public void setSubClan(String subClan) {
        this.subClan = subClan;
    }

    public Gender getGender() {
        return gender;
    }

    public void setGender(Gender gender) {
        this.gender = gender;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public MemberStatus getStatus() {
        return status;
    }

    public void setStatus(MemberStatus status) {
        this.status = status;
    }
}