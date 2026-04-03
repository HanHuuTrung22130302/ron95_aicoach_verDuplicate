package com.aicoach.be.dto.action;

import java.time.LocalDate;

import com.aicoach.be.model.ActionPriority;
import com.aicoach.be.model.ActionStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateActionPlanRequest(
        @NotBlank(message = "Task is required")
        @Size(max = 255, message = "Task must be at most 255 characters")
        String task,
        ActionPriority priority,
        ActionStatus status,
        LocalDate dueDate,
        Integer sortOrder
        ) {

}
