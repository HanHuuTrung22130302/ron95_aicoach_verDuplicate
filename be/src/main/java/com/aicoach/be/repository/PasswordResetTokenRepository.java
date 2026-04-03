package com.aicoach.be.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.aicoach.be.model.PasswordResetToken;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenAndUsedAtIsNull(String token);

    void deleteByUserId(Integer userId);
}
