package com.aicoach.be.dto.skill;

public record SkillTypeResponse(
        Integer skillTypeId,
        String name,
        String description,
        String category,
        Boolean isActive,
        Integer sortOrder
) {
}
