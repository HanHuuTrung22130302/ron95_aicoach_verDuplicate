package com.aicoach.be.dto.auth;

import java.time.Instant;

public record AuthUserResponse(
        Integer id,
        String email,
        Instant createdAt
        ) {

}
