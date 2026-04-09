package com.aicoach.be.dto.skill;

import com.aicoach.be.model.SkillLevel;

import jakarta.validation.constraints.NotNull;

public record CreateSkillRequest(
        @NotNull(message = "Skill type ID is required")
        Integer skillTypeId,
        
        @NotNull(message = "Skill level is required")
        SkillLevel level,
        
        String notes
) {
}
