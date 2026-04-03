package com.aicoach.be.service;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aicoach.be.dto.goal.CreateSmartGoalRequest;
import com.aicoach.be.dto.goal.SmartGoalResponse;
import com.aicoach.be.dto.goal.UpdateSmartGoalRequest;
import com.aicoach.be.exception.NotFoundException;
import com.aicoach.be.model.GoalStatus;
import com.aicoach.be.model.SmartGoal;
import com.aicoach.be.model.User;
import com.aicoach.be.repository.SmartGoalRepository;
import com.aicoach.be.repository.UserRepository;

@Service
public class SmartGoalService {

    private final SmartGoalRepository smartGoalRepository;
    private final UserRepository userRepository;

    public SmartGoalService(SmartGoalRepository smartGoalRepository, UserRepository userRepository) {
        this.smartGoalRepository = smartGoalRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SmartGoalResponse> getByUserId(Integer userId) {
        return smartGoalRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SmartGoalResponse create(Integer userId, CreateSmartGoalRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        SmartGoal goal = new SmartGoal();
        goal.setUser(user);
        goal.setTitle(request.title().trim());
        goal.setGoalSpecific(request.goalSpecific());
        goal.setMeasurable(request.measurable());
        goal.setAchievable(request.achievable());
        goal.setRelevant(request.relevant());
        goal.setTimeBound(request.timeBound());
        goal.setTargetDate(request.targetDate());
        Integer progressPercent = request.progressPercent();
        goal.setProgressPercent(progressPercent == null ? 0 : progressPercent);
        goal.setStatus(request.status() == null ? GoalStatus.ACTIVE : request.status());
        if (goal.getStatus() == GoalStatus.COMPLETED && goal.getCompletedAt() == null) {
            goal.setCompletedAt(Instant.now());
        }

        SmartGoal savedGoal = smartGoalRepository.save(goal);
        return toResponse(savedGoal);
    }

    @Transactional
    public SmartGoalResponse update(Integer goalId, UpdateSmartGoalRequest request) {
        SmartGoal goal = smartGoalRepository.findById(goalId)
                .orElseThrow(() -> new NotFoundException("Goal not found"));

        goal.setTitle(request.title().trim());
        goal.setGoalSpecific(request.goalSpecific());
        goal.setMeasurable(request.measurable());
        goal.setAchievable(request.achievable());
        goal.setRelevant(request.relevant());
        goal.setTimeBound(request.timeBound());
        goal.setTargetDate(request.targetDate());
        Integer progressPercent = request.progressPercent();
        goal.setProgressPercent(progressPercent == null ? 0 : progressPercent);
        goal.setStatus(request.status() == null ? GoalStatus.ACTIVE : request.status());

        if (goal.getStatus() == GoalStatus.COMPLETED) {
            if (goal.getCompletedAt() == null) {
                goal.setCompletedAt(Instant.now());
            }
        } else {
            goal.setCompletedAt(null);
        }

        SmartGoal savedGoal = smartGoalRepository.save(goal);
        return toResponse(savedGoal);
    }

    @Transactional
    public void delete(Integer goalId) {
        if (!smartGoalRepository.existsById(goalId)) {
            throw new NotFoundException("Goal not found");
        }
        smartGoalRepository.deleteById(goalId);
    }

    private SmartGoalResponse toResponse(SmartGoal goal) {
        return new SmartGoalResponse(
                goal.getId(),
                goal.getUser().getId(),
                goal.getTitle(),
                goal.getGoalSpecific(),
                goal.getMeasurable(),
                goal.getAchievable(),
                goal.getRelevant(),
                goal.getTimeBound(),
                goal.getTargetDate(),
                goal.getProgressPercent(),
                goal.getStatus(),
                goal.getCreatedAt(),
                goal.getUpdatedAt(),
                goal.getCompletedAt());
    }
}
