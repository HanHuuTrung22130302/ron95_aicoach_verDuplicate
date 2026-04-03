package com.aicoach.be.dto.goal;

import java.time.LocalDate;

import com.aicoach.be.model.GoalStatus;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateSmartGoalRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must be at most 150 characters")
        String title,
        String goalSpecific,
        String measurable,
        String achievable,
        String relevant,
        String timeBound,
        LocalDate targetDate,
        @Min(value = 0, message = "Progress must be at least 0")
        @Max(value = 100, message = "Progress must be at most 100")
        Integer progressPercent,
        GoalStatus status
        ) {

}
