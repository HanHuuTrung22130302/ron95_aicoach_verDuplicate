package com.aicoach.be.dto.skill;

import com.aicoach.be.model.SkillLevel;

public record SkillResponse(
        Integer id,
        Integer userId,
        Integer skillTypeId,
        String skillTypeName,
        String skillTypeCategory,
        SkillLevel level,
        String notes
) {
}
