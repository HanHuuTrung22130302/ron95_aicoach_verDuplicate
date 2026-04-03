package com.aicoach.be.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.aicoach.be.model.SmartGoal;

public interface SmartGoalRepository extends JpaRepository<SmartGoal, Integer> {

    List<SmartGoal> findByUserIdOrderByCreatedAtDesc(Integer userId);
}
