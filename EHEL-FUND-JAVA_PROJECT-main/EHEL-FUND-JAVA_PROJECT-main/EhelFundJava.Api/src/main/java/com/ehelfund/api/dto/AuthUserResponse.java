package com.ehelfund.api.dto;

import com.ehelfund.api.enums.Role;
import com.ehelfund.api.enums.UserStatus;

public class AuthUserResponse {

    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private Role role;
    private UserStatus status;

    public AuthUserResponse() {
    }

    public AuthUserResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            Role role,
            UserStatus status
    ) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public UserStatus getStatus() {
        return status;
    }

    public void setStatus(UserStatus status) {
        this.status = status;
    }
}