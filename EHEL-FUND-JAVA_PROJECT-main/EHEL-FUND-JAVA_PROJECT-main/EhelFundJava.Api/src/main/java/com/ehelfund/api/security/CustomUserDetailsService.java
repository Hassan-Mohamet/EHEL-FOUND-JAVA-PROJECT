package com.ehelfund.api.security;

import com.ehelfund.api.enums.UserStatus;
import com.ehelfund.api.model.User;
import com.ehelfund.api.repository.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(
            UserRepository userRepository
    ) {
        this.userRepository = userRepository;
    }

    /**
     * Spring Security calls this method during authentication.
     *
     * In this project, the username is the user's email address.
     */
    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(
            String email
    ) throws UsernameNotFoundException {

        String normalizedEmail = normalizeEmail(email);

        User user = userRepository
                .findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(
                        () -> new UsernameNotFoundException(
                                "Invalid email or password."
                        )
                );

        return buildUserDetails(user);
    }

    /**
     * Converts the EHEL Fund User entity into Spring Security UserDetails.
     */
    private UserDetails buildUserDetails(User user) {
        if (user.getRole() == null) {
            throw new IllegalStateException(
                    "The user does not have an assigned role."
            );
        }

        boolean isActive =
                user.getStatus() == UserStatus.ACTIVE;

        SimpleGrantedAuthority authority =
                new SimpleGrantedAuthority(
                        "ROLE_" + user.getRole().name()
                );

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .authorities(List.of(authority))
                .disabled(!isActive)
                .accountExpired(false)
                .accountLocked(false)
                .credentialsExpired(false)
                .build();
    }

    /**
     * Produces a consistent email format before database lookup.
     */
    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new UsernameNotFoundException(
                    "Invalid email or password."
            );
        }

        return email
                .trim()
                .toLowerCase(Locale.ROOT);
    }
}