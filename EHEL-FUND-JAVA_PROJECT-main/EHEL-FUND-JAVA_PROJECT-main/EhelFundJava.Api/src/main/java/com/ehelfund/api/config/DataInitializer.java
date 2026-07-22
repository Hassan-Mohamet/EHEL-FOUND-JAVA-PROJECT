package com.ehelfund.api.config;

import com.ehelfund.api.enums.Role;
import com.ehelfund.api.enums.UserStatus;
import com.ehelfund.api.model.User;
import com.ehelfund.api.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final String ADMIN_EMAIL =
            "admin@ehelfund.com";

    private static final String ADMIN_PASSWORD =
            "admin123";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {

        boolean adminExists =
                userRepository
                        .findByEmailIgnoreCase(ADMIN_EMAIL)
                        .isPresent();

        if (adminExists) {
            System.out.println(
                    "Default Super Admin already exists."
            );
            return;
        }

        User admin = new User();

        admin.setFullName("System Administrator");
        admin.setEmail(ADMIN_EMAIL);
        admin.setPhone(null);

        admin.setPasswordHash(
                passwordEncoder.encode(ADMIN_PASSWORD)
        );

        admin.setRole(Role.SUPER_ADMIN);
        admin.setStatus(UserStatus.ACTIVE);

        userRepository.save(admin);

        System.out.println(
                "Default Super Admin created successfully."
        );
        System.out.println(
                "Email: " + ADMIN_EMAIL
        );
    }
}