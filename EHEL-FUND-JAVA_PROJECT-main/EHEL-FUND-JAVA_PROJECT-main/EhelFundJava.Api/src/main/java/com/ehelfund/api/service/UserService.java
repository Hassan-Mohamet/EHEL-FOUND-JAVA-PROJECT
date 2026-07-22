package com.ehelfund.api.service;

import com.ehelfund.api.dto.UserRequest;
import com.ehelfund.api.dto.UserResponse;
import com.ehelfund.api.model.User;
import com.ehelfund.api.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Returns all users without exposing password hashes.
     */
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .sorted(
                        Comparator.comparing(
                                User::getCreatedAt,
                                Comparator.nullsLast(
                                        Comparator.reverseOrder()
                                )
                        )
                )
                .map(this::mapToResponse)
                .toList();
    }

    /**
     * Returns one user by ID.
     */
    public UserResponse getUserById(Long id) {
        User user = findUserById(id);

        return mapToResponse(user);
    }

    /**
     * Creates a new user.
     */
    @Transactional
    public UserResponse createUser(UserRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());

        ensureEmailIsAvailable(normalizedEmail, null);

        if (request.getPassword() == null
                || request.getPassword().isBlank()) {
            throw new IllegalStateException(
                    "Password is required when creating a new user."
            );
        }

        User user = new User();

        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(normalizeOptionalText(request.getPhone()));
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );
        user.setRole(request.getRole());
        user.setStatus(request.getStatus());

        User savedUser = userRepository.save(user);

        return mapToResponse(savedUser);
    }

    /**
     * Updates an existing user.
     *
     * The password changes only when a non-blank password is supplied.
     */
    @Transactional
    public UserResponse updateUser(
            Long id,
            UserRequest request
    ) {
        User existingUser = findUserById(id);

        String normalizedEmail = normalizeEmail(request.getEmail());

        ensureEmailIsAvailable(normalizedEmail, id);

        existingUser.setFullName(request.getFullName().trim());
        existingUser.setEmail(normalizedEmail);
        existingUser.setPhone(
                normalizeOptionalText(request.getPhone())
        );
        existingUser.setRole(request.getRole());
        existingUser.setStatus(request.getStatus());

        if (request.getPassword() != null
                && !request.getPassword().isBlank()) {
            existingUser.setPasswordHash(
                    passwordEncoder.encode(request.getPassword())
            );
        }

        User updatedUser = userRepository.save(existingUser);

        return mapToResponse(updatedUser);
    }

    /**
     * Deletes an existing user.
     */
    @Transactional
    public void deleteUser(Long id) {
        User user = findUserById(id);

        userRepository.delete(user);
    }

    private User findUserById(Long id) {
        if (id == null || id <= 0) {
            throw new EntityNotFoundException(
                    "User not found with id: " + id
            );
        }

        return userRepository.findById(id)
                .orElseThrow(
                        () -> new EntityNotFoundException(
                                "User not found with id: " + id
                        )
                );
    }

    private void ensureEmailIsAvailable(
            String normalizedEmail,
            Long currentUserId
    ) {
        boolean emailAlreadyExists = userRepository.findAll()
                .stream()
                .anyMatch(user ->
                        user.getEmail() != null
                                && user.getEmail()
                                .equalsIgnoreCase(normalizedEmail)
                                && (
                                currentUserId == null
                                        || !user.getId()
                                        .equals(currentUserId)
                        )
                );

        if (emailAlreadyExists) {
            throw new IllegalStateException(
                    "A user with this email address already exists."
            );
        }
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalStateException(
                    "Email address is required."
            );
        }

        return email
                .trim()
                .toLowerCase(Locale.ROOT);
    }

    private String normalizeOptionalText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    private UserResponse mapToResponse(User user) {
        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setRole(user.getRole());
        response.setStatus(user.getStatus());
        response.setCreatedAt(user.getCreatedAt());

        return response;
    }
}