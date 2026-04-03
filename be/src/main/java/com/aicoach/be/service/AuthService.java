package com.aicoach.be.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aicoach.be.dto.auth.AuthUserResponse;
import com.aicoach.be.dto.auth.SignInRequest;
import com.aicoach.be.dto.auth.SignUpRequest;
import com.aicoach.be.exception.ConflictException;
import com.aicoach.be.exception.UnauthorizedException;
import com.aicoach.be.model.User;
import com.aicoach.be.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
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
        return new AuthUserResponse(savedUser.getId(), savedUser.getFullName(), savedUser.getEmail(), savedUser.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public AuthUserResponse signIn(SignInRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        return new AuthUserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getCreatedAt());
    }
}
