package com.ehelfund.api.config;

import com.ehelfund.api.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private static final String SUPER_ADMIN = "SUPER_ADMIN";
    private static final String CHAIRMAN = "CHAIRMAN";
    private static final String TREASURER = "TREASURER";
    private static final String FAMILY_REPRESENTATIVE =
            "FAMILY_REPRESENTATIVE";
    private static final String HOUSEHOLD_HEAD =
            "HOUSEHOLD_HEAD";
    private static final String MEMBER = "MEMBER";

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter
    ) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    /**
     * Configures authentication and role-based authorization
     * for the EHEL Fund REST API.
     */
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http
                /*
                 * JWT REST APIs do not use CSRF tokens because
                 * authentication is sent through the Authorization header.
                 */
                .csrf(csrf -> csrf.disable())

                /*
                 * Uses the CORS configuration declared below.
                 */
                .cors(cors -> cors.configurationSource(
                        corsConfigurationSource()
                ))

                /*
                 * Disables Spring Security's generated login page.
                 */
                .formLogin(formLogin -> formLogin.disable())

                /*
                 * Disables HTTP Basic authentication.
                 */
                .httpBasic(httpBasic -> httpBasic.disable())

                /*
                 * JWT authentication is stateless.
                 */
                .sessionManagement(session -> session
                        .sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                /*
                 * Configures public routes and role-protected routes.
                 */
                .authorizeHttpRequests(authorize -> authorize

                        /*
                         * Allows browser CORS preflight requests.
                         */
                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        )
                        .permitAll()

                        /*
                         * Login remains public.
                         */
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/login"
                        )
                        .permitAll()

                        /*
                         * Allows Swagger UI and OpenAPI documentation
                         * without authentication.
                         */
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html"
                        )
                        .permitAll()

                        /*
                         * Allows Spring Boot's internal error endpoint.
                         */
                        .requestMatchers("/error")
                        .permitAll()

                        /*
                         * Users management:
                         * SUPER_ADMIN only.
                         */
                        .requestMatchers("/api/users/**")
                        .hasRole(SUPER_ADMIN)

                        /*
                         * Settings management:
                         * SUPER_ADMIN only.
                         */
                        .requestMatchers("/api/settings/**")
                        .hasRole(SUPER_ADMIN)

                        /*
                         * Members:
                         * Available to every authenticated EHEL Fund role.
                         */
                        .requestMatchers("/api/members/**")
                        .hasAnyRole(
                                SUPER_ADMIN,
                                CHAIRMAN,
                                TREASURER,
                                FAMILY_REPRESENTATIVE,
                                HOUSEHOLD_HEAD,
                                MEMBER
                        )

                        /*
                         * Contributions:
                         * Available to every authenticated EHEL Fund role.
                         */
                        .requestMatchers("/api/contributions/**")
                        .hasAnyRole(
                                SUPER_ADMIN,
                                CHAIRMAN,
                                TREASURER,
                                FAMILY_REPRESENTATIVE,
                                HOUSEHOLD_HEAD,
                                MEMBER
                        )

                        /*
                         * Requests:
                         * HOUSEHOLD_HEAD is not allowed.
                         */
                        .requestMatchers("/api/requests/**")
                        .hasAnyRole(
                                SUPER_ADMIN,
                                CHAIRMAN,
                                TREASURER,
                                FAMILY_REPRESENTATIVE,
                                MEMBER
                        )

                        /*
                         * Reports:
                         * MEMBER is not allowed.
                         */
                        .requestMatchers("/api/reports/**")
                        .hasAnyRole(
                                SUPER_ADMIN,
                                CHAIRMAN,
                                TREASURER,
                                FAMILY_REPRESENTATIVE,
                                HOUSEHOLD_HEAD
                        )

                        /*
                         * Any remaining endpoint requires authentication.
                         */
                        .anyRequest()
                        .authenticated()
                )

                /*
                 * Validates JWT before Spring Security performs
                 * endpoint authorization.
                 */
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    /**
     * Allows the existing React frontend to communicate
     * with the Spring Boot backend.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of(
                        "http://localhost:5173",
                        "http://localhost:4173"
                )
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(
                List.of(
                        "Authorization",
                        "Content-Type",
                        "Accept",
                        "Origin"
                )
        );

        configuration.setExposedHeaders(
                List.of("Authorization")
        );

        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }
}