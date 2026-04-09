package com.aicoach.be.dto.skill;

import com.aicoach.be.model.SkillLevel;

import jakarta.validation.constraints.NotNull;

public record UpdateSkillRequest(
        @NotNull(message = "Skill level is required")
        SkillLevel level,
        
        String notes
) {
}
