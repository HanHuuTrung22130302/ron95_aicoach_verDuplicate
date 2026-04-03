package com.aicoach.be.dto.auth;

import java.time.Instant;

public record ForgotPasswordResponse(
        String message,
        Instant expiresAt
        ) {

}
