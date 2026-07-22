package com.ehelfund.api.service;

import com.ehelfund.api.dto.SettingRequest;
import com.ehelfund.api.dto.SettingResponse;
import com.ehelfund.api.dto.SystemSettingsRequest;
import com.ehelfund.api.dto.SystemSettingsResponse;
import com.ehelfund.api.enums.Role;
import com.ehelfund.api.model.Setting;
import com.ehelfund.api.model.User;
import com.ehelfund.api.repository.ContributionRepository;
import com.ehelfund.api.repository.EmergencyRequestRepository;
import com.ehelfund.api.repository.MemberRepository;
import com.ehelfund.api.repository.SettingRepository;
import com.ehelfund.api.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class SettingService {

    private static final String DEFAULT_CONTRIBUTION_KEY =
            "default_contribution";

    private static final String GRACE_PERIOD_DAYS_KEY =
            "grace_period_days";

    private static final String PENALTY_MULTIPLIER_KEY =
            "penalty_multiplier";

    private static final BigDecimal DEFAULT_CONTRIBUTION =
            new BigDecimal("5");

    private static final Integer DEFAULT_GRACE_PERIOD_DAYS =
            15;

    private static final BigDecimal DEFAULT_PENALTY_MULTIPLIER =
            new BigDecimal("2");

    private final SettingRepository settingRepository;

    private final ContributionRepository
            contributionRepository;

    private final EmergencyRequestRepository
            emergencyRequestRepository;

    private final MemberRepository memberRepository;

    private final UserRepository userRepository;

    public SettingService(
            SettingRepository settingRepository,
            ContributionRepository contributionRepository,
            EmergencyRequestRepository emergencyRequestRepository,
            MemberRepository memberRepository,
            UserRepository userRepository
    ) {
        this.settingRepository = settingRepository;
        this.contributionRepository =
                contributionRepository;
        this.emergencyRequestRepository =
                emergencyRequestRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public SystemSettingsResponse getSystemSettings() {

        BigDecimal defaultContribution =
                getDecimalSetting(
                        DEFAULT_CONTRIBUTION_KEY,
                        DEFAULT_CONTRIBUTION
                );

        Integer gracePeriodDays =
                getIntegerSetting(
                        GRACE_PERIOD_DAYS_KEY,
                        DEFAULT_GRACE_PERIOD_DAYS
                );

        BigDecimal penaltyMultiplier =
                getDecimalSetting(
                        PENALTY_MULTIPLIER_KEY,
                        DEFAULT_PENALTY_MULTIPLIER
                );

        return new SystemSettingsResponse(
                defaultContribution,
                gracePeriodDays,
                penaltyMultiplier
        );
    }

    public SystemSettingsResponse updateSystemSettings(
            SystemSettingsRequest request
    ) {
        requireSuperAdmin();

        upsertSetting(
                DEFAULT_CONTRIBUTION_KEY,
                request
                        .getDefaultContribution()
                        .toPlainString(),
                "Default monthly contribution amount"
        );

        upsertSetting(
                GRACE_PERIOD_DAYS_KEY,
                request
                        .getGracePeriodDays()
                        .toString(),
                "Number of grace period days"
        );

        upsertSetting(
                PENALTY_MULTIPLIER_KEY,
                request
                        .getPenaltyMultiplier()
                        .toPlainString(),
                "Penalty multiplier for missed contributions"
        );

        return getSystemSettings();
    }

    public SystemSettingsResponse resetDefaultSettings() {
        requireSuperAdmin();

        upsertDefaultSettings();

        return getSystemSettings();
    }

    public void resetSystem() {
        requireSuperAdmin();

        /*
         * Delete child records first because contributions
         * and emergency requests reference members.
         */
        contributionRepository.deleteAllInBatch();

        emergencyRequestRepository.deleteAllInBatch();

        memberRepository.deleteAllInBatch();

        /*
         * Keep SUPER_ADMIN users so the administrator
         * is not locked out after resetting the system.
         */
        List<User> removableUsers =
                userRepository
                        .findAll()
                        .stream()
                        .filter(user ->
                                user.getRole()
                                        != Role.SUPER_ADMIN
                        )
                        .toList();

        if (!removableUsers.isEmpty()) {
            userRepository.deleteAll(removableUsers);
        }

        upsertDefaultSettings();
    }

    private void upsertDefaultSettings() {

        upsertSetting(
                DEFAULT_CONTRIBUTION_KEY,
                DEFAULT_CONTRIBUTION
                        .toPlainString(),
                "Default monthly contribution amount"
        );

        upsertSetting(
                GRACE_PERIOD_DAYS_KEY,
                DEFAULT_GRACE_PERIOD_DAYS
                        .toString(),
                "Number of grace period days"
        );

        upsertSetting(
                PENALTY_MULTIPLIER_KEY,
                DEFAULT_PENALTY_MULTIPLIER
                        .toPlainString(),
                "Penalty multiplier for missed contributions"
        );
    }

    private void upsertSetting(
            String settingKey,
            String settingValue,
            String description
    ) {
        Setting setting =
                settingRepository
                        .findBySettingKey(settingKey)
                        .orElseGet(Setting::new);

        setting.setSettingKey(settingKey);
        setting.setSettingValue(settingValue);
        setting.setDescription(description);

        settingRepository.save(setting);
    }

    private BigDecimal getDecimalSetting(
            String settingKey,
            BigDecimal defaultValue
    ) {
        return settingRepository
                .findBySettingKey(settingKey)
                .map(Setting::getSettingValue)
                .map(value -> {
                    try {
                        return new BigDecimal(value);
                    } catch (
                            NumberFormatException exception
                    ) {
                        return defaultValue;
                    }
                })
                .orElse(defaultValue);
    }

    private Integer getIntegerSetting(
            String settingKey,
            Integer defaultValue
    ) {
        return settingRepository
                .findBySettingKey(settingKey)
                .map(Setting::getSettingValue)
                .map(value -> {
                    try {
                        return Integer.parseInt(value);
                    } catch (
                            NumberFormatException exception
                    ) {
                        return defaultValue;
                    }
                })
                .orElse(defaultValue);
    }

    private void requireSuperAdmin() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (
                authentication == null
                        || !authentication
                        .isAuthenticated()
        ) {
            throw new AccessDeniedException(
                    "You are not authorized to perform this action."
            );
        }

        boolean isSuperAdmin =
                authentication
                        .getAuthorities()
                        .stream()
                        .map(
                                GrantedAuthority
                                        ::getAuthority
                        )
                        .anyMatch(authority ->
                                authority.equals(
                                        "SUPER_ADMIN"
                                )
                                        || authority.equals(
                                        "ROLE_SUPER_ADMIN"
                                )
                        );

        if (!isSuperAdmin) {
            throw new AccessDeniedException(
                    "Only a Super Admin can manage system settings."
            );
        }
    }

    @Transactional(readOnly = true)
    public List<SettingResponse> getAllSettings() {

        return settingRepository
                .findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public SettingResponse getSettingById(
            Long id
    ) {
        Setting setting =
                findSettingEntityById(id);

        return mapToResponse(setting);
    }

    @Transactional(readOnly = true)
    public SettingResponse getSettingByKey(
            String settingKey
    ) {
        Setting setting =
                settingRepository
                        .findBySettingKey(
                                normalizeKey(
                                        settingKey
                                )
                        )
                        .orElseThrow(() ->
                                new EntityNotFoundException(
                                        "Setting not found with key: "
                                                + settingKey
                                )
                        );

        return mapToResponse(setting);
    }

    public SettingResponse createSetting(
            SettingRequest request
    ) {
        requireSuperAdmin();

        String normalizedKey =
                normalizeKey(
                        request.getSettingKey()
                );

        if (
                settingRepository
                        .existsBySettingKey(
                                normalizedKey
                        )
        ) {
            throw new IllegalStateException(
                    "A setting already exists with key: "
                            + normalizedKey
            );
        }

        Setting setting = new Setting();

        setting.setSettingKey(normalizedKey);

        setting.setSettingValue(
                request
                        .getSettingValue()
                        .trim()
        );

        setting.setDescription(
                normalizeOptionalText(
                        request.getDescription()
                )
        );

        Setting savedSetting =
                settingRepository.save(setting);

        return mapToResponse(savedSetting);
    }

    public SettingResponse updateSetting(
            Long id,
            SettingRequest request
    ) {
        requireSuperAdmin();

        Setting setting =
                findSettingEntityById(id);

        String normalizedKey =
                normalizeKey(
                        request.getSettingKey()
                );

        boolean keyChanged =
                !setting
                        .getSettingKey()
                        .equals(normalizedKey);

        if (
                keyChanged
                        && settingRepository
                        .existsBySettingKey(
                                normalizedKey
                        )
        ) {
            throw new IllegalStateException(
                    "A setting already exists with key: "
                            + normalizedKey
            );
        }

        setting.setSettingKey(normalizedKey);

        setting.setSettingValue(
                request
                        .getSettingValue()
                        .trim()
        );

        setting.setDescription(
                normalizeOptionalText(
                        request.getDescription()
                )
        );

        Setting updatedSetting =
                settingRepository.save(setting);

        return mapToResponse(updatedSetting);
    }

    public void deleteSetting(Long id) {
        requireSuperAdmin();

        Setting setting =
                findSettingEntityById(id);

        settingRepository.delete(setting);
    }

    private Setting findSettingEntityById(
            Long id
    ) {
        return settingRepository
                .findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Setting not found with ID: "
                                        + id
                        )
                );
    }

    private SettingResponse mapToResponse(
            Setting setting
    ) {
        return new SettingResponse(
                setting.getId(),
                setting.getSettingKey(),
                setting.getSettingValue(),
                setting.getDescription(),
                setting.getCreatedAt(),
                setting.getUpdatedAt()
        );
    }

    private String normalizeKey(
            String settingKey
    ) {
        return settingKey
                .trim()
                .toLowerCase()
                .replace(" ", "_");
    }

    private String normalizeOptionalText(
            String value
    ) {
        if (
                value == null
                        || value.isBlank()
        ) {
            return null;
        }

        return value.trim();
    }
}