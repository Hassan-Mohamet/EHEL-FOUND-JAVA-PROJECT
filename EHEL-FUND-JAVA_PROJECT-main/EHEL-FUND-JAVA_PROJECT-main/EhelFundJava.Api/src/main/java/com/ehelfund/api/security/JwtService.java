package com.ehelfund.api.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    private final String jwtSecret;
    private final long jwtExpirationMilliseconds;
    private final String jwtIssuer;

    public JwtService(
            @Value("${app.jwt.secret}") String jwtSecret,
            @Value("${app.jwt.expiration-milliseconds}")
            long jwtExpirationMilliseconds,
            @Value("${app.jwt.issuer}") String jwtIssuer
    ) {
        this.jwtSecret = jwtSecret;
        this.jwtExpirationMilliseconds =
                jwtExpirationMilliseconds;
        this.jwtIssuer = jwtIssuer;
    }

    /**
     * Generates a signed JWT for an authenticated user.
     */
    public String generateToken(UserDetails userDetails) {
        Map<String, Object> extraClaims = new HashMap<>();

        String role = userDetails.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .findFirst()
                .orElse("");

        extraClaims.put("role", role);

        return generateToken(extraClaims, userDetails);
    }

    /**
     * Generates a JWT with additional custom claims.
     */
    public String generateToken(
            Map<String, Object> extraClaims,
            UserDetails userDetails
    ) {
        Date issuedAt = new Date();

        Date expirationDate = new Date(
                issuedAt.getTime()
                        + jwtExpirationMilliseconds
        );

        return Jwts.builder()
                .claims(extraClaims)
                .subject(userDetails.getUsername())
                .issuer(jwtIssuer)
                .issuedAt(issuedAt)
                .expiration(expirationDate)
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * Extracts the user's email from the token subject.
     */
    public String extractUsername(String token) {
        return extractClaim(
                token,
                Claims::getSubject
        );
    }

    /**
     * Extracts the token expiration date.
     */
    public Date extractExpiration(String token) {
        return extractClaim(
                token,
                Claims::getExpiration
        );
    }

    /**
     * Extracts one claim using the provided resolver.
     */
    public <T> T extractClaim(
            String token,
            Function<Claims, T> claimsResolver
    ) {
        Claims claims = extractAllClaims(token);

        return claimsResolver.apply(claims);
    }

    /**
     * Checks whether the token belongs to the supplied user
     * and has not expired.
     */
    public boolean isTokenValid(
            String token,
            UserDetails userDetails
    ) {
        String username = extractUsername(token);

        return username.equalsIgnoreCase(
                userDetails.getUsername()
        ) && !isTokenExpired(token);
    }

    /**
     * Checks whether the JWT expiration date has passed.
     */
    public boolean isTokenExpired(String token) {
        return extractExpiration(token)
                .before(new Date());
    }

    /**
     * Returns the configured token lifetime in milliseconds.
     */
    public long getExpirationMilliseconds() {
        return jwtExpirationMilliseconds;
    }

    /**
     * Parses and verifies the signed JWT.
     *
     * Invalid signatures, expired tokens and malformed tokens
     * will cause JJWT exceptions.
     */
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .requireIssuer(jwtIssuer)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Converts the Base64 configuration value into an
     * HMAC SecretKey.
     */
    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);

        return Keys.hmacShaKeyFor(keyBytes);
    }
}