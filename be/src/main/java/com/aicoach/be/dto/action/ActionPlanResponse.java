package com.aicoach.be.dto.action;

import java.time.Instant;
import java.time.LocalDate;

import com.aicoach.be.model.ActionPriority;
import com.aicoach.be.model.ActionStatus;

public record ActionPlanResponse(
        Integer id,
        Integer goalId,
        Integer userId,
        String task,
        ActionPriority priority,
        ActionStatus status,
        LocalDate dueDate,
        Integer sortOrder,
        Instant createdAt,
        Instant updatedAt,
        Instant completedAt
        ) {

}
