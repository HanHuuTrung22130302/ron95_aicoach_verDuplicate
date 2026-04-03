package com.aicoach.be.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aicoach.be.dto.auth.AuthUserResponse;
import com.aicoach.be.dto.auth.ChangePasswordRequest;
import com.aicoach.be.dto.auth.ForgotPasswordRequest;
import com.aicoach.be.dto.auth.ForgotPasswordResponse;
import com.aicoach.be.dto.auth.ResetPasswordRequest;
import com.aicoach.be.dto.auth.SignInRequest;
import com.aicoach.be.dto.auth.SignUpRequest;
import com.aicoach.be.dto.common.ApiResponse;
import com.aicoach.be.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/sign-up")
    public ResponseEntity<ApiResponse<AuthUserResponse>> signUp(@Valid @RequestBody SignUpRequest request) {
        AuthUserResponse user = authService.signUp(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>("Account created successfully", user));
    }

    @PostMapping("/sign-in")
    public ResponseEntity<ApiResponse<AuthUserResponse>> signIn(@Valid @RequestBody SignInRequest request) {
        AuthUserResponse user = authService.signIn(request);
        return ResponseEntity.ok(new ApiResponse<>("Sign in successful", user));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<ForgotPasswordResponse>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        ForgotPasswordResponse response = authService.forgotPassword(request);
        return ResponseEntity.ok(new ApiResponse<>(
                "If this email exists, an OTP has been sent.",
                response));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(new ApiResponse<>("Password has been reset successfully", null));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(request);
        return ResponseEntity.ok(new ApiResponse<>("Password has been changed successfully", null));
    }
}
