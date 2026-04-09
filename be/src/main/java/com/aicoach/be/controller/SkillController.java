package com.aicoach.be.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aicoach.be.dto.common.ApiResponse;
import com.aicoach.be.dto.skill.CreateSkillRequest;
import com.aicoach.be.dto.skill.SkillResponse;
import com.aicoach.be.dto.skill.SkillTypeResponse;
import com.aicoach.be.dto.skill.UpdateSkillRequest;
import com.aicoach.be.service.SkillService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @GetMapping("/types")
    public ResponseEntity<ApiResponse<List<SkillTypeResponse>>> getAllSkillTypes() {
        List<SkillTypeResponse> skillTypes = skillService.getAllSkillTypes();
        return ResponseEntity.ok(new ApiResponse<>("Skill types fetched successfully", skillTypes));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<SkillResponse>>> getUserSkills(@RequestParam Integer userId) {
        List<SkillResponse> skills = skillService.getUserSkills(userId);
        return ResponseEntity.ok(new ApiResponse<>("User skills fetched successfully", skills));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SkillResponse>> createSkill(
            @RequestParam Integer userId,
            @Valid @RequestBody CreateSkillRequest request) {
        SkillResponse created = skillService.createSkill(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>("Skill added successfully", created));
    }

    @PutMapping("/{skillId}")
    public ResponseEntity<ApiResponse<SkillResponse>> updateSkill(
            @PathVariable Integer skillId,
            @Valid @RequestBody UpdateSkillRequest request) {
        SkillResponse updated = skillService.updateSkill(skillId, request);
        return ResponseEntity.ok(new ApiResponse<>("Skill updated successfully", updated));
    }

    @DeleteMapping("/{skillId}")
    public ResponseEntity<ApiResponse<Void>> deleteSkill(@PathVariable Integer skillId) {
        skillService.deleteSkill(skillId);
        return ResponseEntity.ok(new ApiResponse<>("Skill deleted successfully", null));
    }
}
