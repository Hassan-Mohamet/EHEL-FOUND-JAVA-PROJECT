package com.ehelfund.api.controller;

import com.ehelfund.api.dto.SettingRequest;
import com.ehelfund.api.dto.SettingResponse;
import com.ehelfund.api.dto.SystemSettingsRequest;
import com.ehelfund.api.dto.SystemSettingsResponse;
import com.ehelfund.api.service.SettingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingService settingService;

    public SettingsController(
            SettingService settingService
    ) {
        this.settingService = settingService;
    }

    /*
     * Endpoint used by Settings.jsx:
     * GET /api/settings
     */
    @GetMapping
    public ResponseEntity<SystemSettingsResponse>
    getSystemSettings() {
        return ResponseEntity.ok(
                settingService.getSystemSettings()
        );
    }

    /*
     * Endpoint used by Settings.jsx:
     * PUT /api/settings
     */
    @PutMapping
    public ResponseEntity<SystemSettingsResponse>
    updateSystemSettings(
            @Valid
            @RequestBody
            SystemSettingsRequest request
    ) {
        return ResponseEntity.ok(
                settingService.updateSystemSettings(
                        request
                )
        );
    }

    /*
     * Optional backend reset-default endpoint.
     */
    @PutMapping("/reset-default")
    public ResponseEntity<SystemSettingsResponse>
    resetDefaultSettings() {
        return ResponseEntity.ok(
                settingService.resetDefaultSettings()
        );
    }

    /*
     * Endpoint used by the Reset System button:
     * DELETE /api/settings/reset-system
     */
    @DeleteMapping("/reset-system")
    public ResponseEntity<Map<String, String>>
    resetSystem() {
        settingService.resetSystem();

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "System reset successfully. Super Admin accounts were preserved."
                )
        );
    }

    /*
     * Existing individual setting endpoints
     * are preserved below.
     */

    @GetMapping("/all")
    public ResponseEntity<List<SettingResponse>>
    getAllSettings() {
        return ResponseEntity.ok(
                settingService.getAllSettings()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<SettingResponse>
    getSettingById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                settingService.getSettingById(id)
        );
    }

    @GetMapping("/key/{settingKey}")
    public ResponseEntity<SettingResponse>
    getSettingByKey(
            @PathVariable String settingKey
    ) {
        return ResponseEntity.ok(
                settingService.getSettingByKey(
                        settingKey
                )
        );
    }

    @PostMapping
    public ResponseEntity<SettingResponse>
    createSetting(
            @Valid
            @RequestBody
            SettingRequest request
    ) {
        SettingResponse createdSetting =
                settingService.createSetting(
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdSetting);
    }

    @PutMapping("/{id}")
    public ResponseEntity<SettingResponse>
    updateSetting(
            @PathVariable Long id,
            @Valid
            @RequestBody
            SettingRequest request
    ) {
        return ResponseEntity.ok(
                settingService.updateSetting(
                        id,
                        request
                )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void>
    deleteSetting(
            @PathVariable Long id
    ) {
        settingService.deleteSetting(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}