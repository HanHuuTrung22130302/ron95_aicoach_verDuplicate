package com.aicoach.be.dto.common;

public record ApiResponse<T>(
        String message,
        T data
        ) {

}
