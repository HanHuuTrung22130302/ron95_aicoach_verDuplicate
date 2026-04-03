package com.aicoach.be.dto.goal;

import java.time.Instant;
import java.time.LocalDate;

import com.aicoach.be.model.GoalStatus;

public record SmartGoalResponse(
        Integer id,
        Integer userId,
        String title,
        String goalSpecific,
        String measurable,
        String achievable,
        String relevant,
        String timeBound,
        LocalDate targetDate,
        Integer progressPercent,
        GoalStatus status,
        Instant createdAt,
        Instant updatedAt,
        Instant completedAt
        ) {

}
