package com.ehelfund.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SettingRequest {

    @NotBlank(message = "Setting key is required")
    @Size(
            max = 100,
            message = "Setting key must not exceed 100 characters"
    )
    private String settingKey;

    @NotBlank(message = "Setting value is required")
    @Size(
            max = 255,
            message = "Setting value must not exceed 255 characters"
    )
    private String settingValue;

    @Size(
            max = 500,
            message = "Description must not exceed 500 characters"
    )
    private String description;

    public SettingRequest() {
    }

    public SettingRequest(
            String settingKey,
            String settingValue,
            String description
    ) {
        this.settingKey = settingKey;
        this.settingValue = settingValue;
        this.description = description;
    }

    public String getSettingKey() {
        return settingKey;
    }

    public void setSettingKey(String settingKey) {
        this.settingKey = settingKey;
    }

    public String getSettingValue() {
        return settingValue;
    }

    public void setSettingValue(String settingValue) {
        this.settingValue = settingValue;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}