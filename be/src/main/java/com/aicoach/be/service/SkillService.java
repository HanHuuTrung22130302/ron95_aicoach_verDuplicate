package com.aicoach.be.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aicoach.be.dto.skill.CreateSkillRequest;
import com.aicoach.be.dto.skill.SkillResponse;
import com.aicoach.be.dto.skill.SkillTypeResponse;
import com.aicoach.be.dto.skill.UpdateSkillRequest;
import com.aicoach.be.exception.ApiException;
import com.aicoach.be.exception.ConflictException;
import com.aicoach.be.exception.NotFoundException;
import com.aicoach.be.model.Skill;
import com.aicoach.be.model.SkillType;
import com.aicoach.be.model.User;
import com.aicoach.be.repository.SkillRepository;
import com.aicoach.be.repository.SkillTypeRepository;
import com.aicoach.be.repository.UserRepository;

@Service
public class SkillService {

    private final SkillRepository skillRepository;
    private final SkillTypeRepository skillTypeRepository;
    private final UserRepository userRepository;

    public SkillService(SkillRepository skillRepository, SkillTypeRepository skillTypeRepository,
            UserRepository userRepository) {
        this.skillRepository = skillRepository;
        this.skillTypeRepository = skillTypeRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SkillTypeResponse> getAllSkillTypes() {
        return skillTypeRepository.findByIsActiveTrueOrderBySortOrderAsc()
                .stream()
                .map(this::toSkillTypeResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> getUserSkills(Integer userId) {
        return skillRepository.findByUserIdOrderBySkillType_SortOrderAsc(userId)
                .stream()
                .map(this::toSkillResponse)
                .toList();
    }

    @Transactional
    public SkillResponse createSkill(Integer userId, CreateSkillRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        SkillType skillType = skillTypeRepository.findById(request.skillTypeId())
                .orElseThrow(() -> new NotFoundException("Skill type not found"));

        if (skillRepository.existsByUserIdAndSkillTypeSkillTypeId(userId, request.skillTypeId())) {
            throw new ConflictException("User already has this skill. Please update instead.");
        }

        Skill skill = new Skill();
        skill.setUser(user);
        skill.setSkillType(skillType);
        skill.setLevel(request.level());

        Skill savedSkill = skillRepository.save(skill);
        return toSkillResponse(savedSkill);
    }

    @Transactional
    public SkillResponse updateSkill(Integer skillId, UpdateSkillRequest request) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new NotFoundException("Skill not found"));

        skill.setLevel(request.level());

        Skill savedSkill = skillRepository.save(skill);
        return toSkillResponse(savedSkill);
    }

    @Transactional
    public void deleteSkill(Integer skillId) {
        if (!skillRepository.existsById(skillId)) {
            throw new NotFoundException("Skill not found");
        }
        skillRepository.deleteById(skillId);
    }

    @Transactional(readOnly = true)
    public String getUserSkillsSummary(Integer userId) {
        List<Skill> skills = skillRepository.findByUserIdOrderBySkillType_SortOrderAsc(userId);
        
        if (skills.isEmpty()) {
            return "No skills recorded yet";
        }

        StringBuilder summary = new StringBuilder();
        for (Skill skill : skills) {
            summary.append(skill.getSkillType().getName())
                   .append(" (")
                   .append(skill.getLevel().name())
                   .append("), ");
        }
        
        // Remove trailing comma and space
        if (summary.length() > 2) {
            summary.setLength(summary.length() - 2);
        }
        
        return summary.toString();
    }

    private SkillResponse toSkillResponse(Skill skill) {
        return new SkillResponse(
                skill.getId(),
                skill.getUser().getId(),
                skill.getSkillType().getSkillTypeId(),
                skill.getSkillType().getName(),
                skill.getSkillType().getCategory(),
                skill.getLevel(),
                null);
    }

    private SkillTypeResponse toSkillTypeResponse(SkillType skillType) {
        return new SkillTypeResponse(
                skillType.getSkillTypeId(),
                skillType.getName(),
                skillType.getDescription(),
                skillType.getCategory(),
                skillType.getIsActive(),
                skillType.getSortOrder());
    }
}
