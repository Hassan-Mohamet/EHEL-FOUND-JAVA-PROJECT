package com.ehelfund.api.service;

import com.ehelfund.api.dto.AuthUserResponse;
import com.ehelfund.api.dto.LoginRequest;
import com.ehelfund.api.dto.LoginResponse;
import com.ehelfund.api.enums.UserStatus;
import com.ehelfund.api.model.User;
import com.ehelfund.api.repository.UserRepository;
import com.ehelfund.api.security.CustomUserDetailsService;
import com.ehelfund.api.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final CustomUserDetailsService customUserDetailsService;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            CustomUserDetailsService customUserDetailsService,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.customUserDetailsService = customUserDetailsService;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());

        User user = userRepository
                .findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(
                        () -> new BadCredentialsException(
                                "Invalid email or password."
                        )
                );

        validateAccountStatus(user);
        validatePassword(request.getPassword(), user);

        UserDetails userDetails =
                customUserDetailsService.loadUserByUsername(
                        normalizedEmail
                );

        String token = jwtService.generateToken(userDetails);

        AuthUserResponse authenticatedUser =
                mapToAuthUserResponse(user);

        return new LoginResponse(
                token,
                authenticatedUser
        );
    }

    private void validateAccountStatus(User user) {
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new DisabledException(
                    "Your account is not active. Please contact the administrator."
            );
        }
    }

    private void validatePassword(
            String rawPassword,
            User user
    ) {
        if (rawPassword == null
                || rawPassword.isBlank()
                || user.getPasswordHash() == null
                || !passwordEncoder.matches(
                rawPassword,
                user.getPasswordHash()
        )) {
            throw new BadCredentialsException(
                    "Invalid email or password."
            );
        }
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new BadCredentialsException(
                    "Invalid email or password."
            );
        }

        return email
                .trim()
                .toLowerCase(Locale.ROOT);
    }

    private AuthUserResponse mapToAuthUserResponse(
            User user
    ) {
        return new AuthUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getStatus()
        );
    }
}