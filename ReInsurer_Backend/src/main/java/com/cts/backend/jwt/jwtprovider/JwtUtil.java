package com.cts.backend.jwt.jwtprovider;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import java.security.Key;
import java.util.Date;

public class JwtUtil {
    private static final String SECRET = "yourSecretKeyyourSecretKeyyourSecretKey"; // 256-bit
    private static final long EXPIRATION = 3600000; // 1 hour

    private static final Key key = Keys.hmacShaKeyFor(SECRET.getBytes());

    public static String generateToken(String username, String role) {
        return Jwts.builder()
                .setSubject(username)
                .claim("role", role)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public static Claims validateToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}

// JwtFilter -> Handles Token Creation and Validation
// hmac = hash-based authentication code, sha = secure hash algorithm(256, fixed length)
// Both combined is HS256
