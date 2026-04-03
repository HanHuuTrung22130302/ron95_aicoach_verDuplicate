package com.aicoach.be.service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aicoach.be.dto.auth.AuthUserResponse;
import com.aicoach.be.dto.auth.ChangePasswordRequest;
import com.aicoach.be.dto.auth.ForgotPasswordRequest;
import com.aicoach.be.dto.auth.ForgotPasswordResponse;
import com.aicoach.be.dto.auth.ResetPasswordRequest;
import com.aicoach.be.dto.auth.SignInRequest;
import com.aicoach.be.dto.auth.SignUpRequest;
import com.aicoach.be.exception.BadRequestException;
import com.aicoach.be.exception.ConflictException;
import com.aicoach.be.exception.UnauthorizedException;
import com.aicoach.be.model.PasswordResetToken;
import com.aicoach.be.model.User;
import com.aicoach.be.repository.PasswordResetTokenRepository;
import com.aicoach.be.repository.UserRepository;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final long RESET_TOKEN_TTL_MINUTES = 10;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthUserResponse signUp(SignUpRequest request) {
        String normalizedFullName = request.fullName().trim();
        String normalizedEmail = request.email().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("Email already exists");
        }

        User user = new User();
        user.setFullName(normalizedFullName);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.password()));

        User savedUser = userRepository.save(user);
        return new AuthUserResponse(savedUser.getId(), savedUser.getFullName(), savedUser.getEmail(), savedUser.getCreatedAt(), null, null);
    }

    @Transactional(readOnly = true)
    public AuthUserResponse signIn(SignInRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        String accessToken = jwtService.generateAccessToken(user);
        Instant sessionExpiresAt = jwtService.getExpirationInstant();
        return new AuthUserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getCreatedAt(), accessToken, sessionExpiresAt);
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        Optional<User> userOptional = userRepository.findByEmailIgnoreCase(normalizedEmail);
        if (userOptional.isEmpty()) {
            return new ForgotPasswordResponse(
                    "If this email exists, an OTP has been sent.",
                    null);
        }

        User user = userOptional.get();
        passwordResetTokenRepository.deleteByUserId(user.getId());

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setToken(generateOtp());
        resetToken.setExpiresAt(Instant.now().plus(RESET_TOKEN_TTL_MINUTES, ChronoUnit.MINUTES));

        PasswordResetToken savedToken = passwordResetTokenRepository.save(resetToken);
        emailService.sendPasswordResetEmail(user, savedToken.getToken());
        return new ForgotPasswordResponse(
                "If this email exists, an OTP has been sent.",
                savedToken.getExpiresAt());
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenAndUsedAtIsNull(request.token().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired OTP"));

        if (resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("OTP has expired");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetToken.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(resetToken);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new UnauthorizedException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private String generateOtp() {
        int otpNumber = SECURE_RANDOM.nextInt(900000) + 100000;
        return String.valueOf(otpNumber);
    }
}
