package com.aicoach.be.service;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aicoach.be.dto.action.ActionPlanResponse;
import com.aicoach.be.dto.action.CreateActionPlanRequest;
import com.aicoach.be.dto.action.UpdateActionPlanRequest;
import com.aicoach.be.exception.NotFoundException;
import com.aicoach.be.model.ActionPlan;
import com.aicoach.be.model.ActionPriority;
import com.aicoach.be.model.ActionStatus;
import com.aicoach.be.model.SmartGoal;
import com.aicoach.be.repository.ActionPlanRepository;
import com.aicoach.be.repository.SmartGoalRepository;

@Service
public class ActionPlanService {

    private final ActionPlanRepository actionPlanRepository;
    private final SmartGoalRepository smartGoalRepository;

    public ActionPlanService(ActionPlanRepository actionPlanRepository, SmartGoalRepository smartGoalRepository) {
        this.actionPlanRepository = actionPlanRepository;
        this.smartGoalRepository = smartGoalRepository;
    }

    @Transactional(readOnly = true)
    public List<ActionPlanResponse> getByUserId(Integer userId) {
        return actionPlanRepository.findByGoalUserIdOrderByDueDateAscIdAsc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ActionPlanResponse> getByGoalId(Integer goalId) {
        return actionPlanRepository.findByGoalIdOrderByDueDateAscIdAsc(goalId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ActionPlanResponse create(Integer goalId, CreateActionPlanRequest request) {
        SmartGoal goal = smartGoalRepository.findById(goalId)
                .orElseThrow(() -> new NotFoundException("Goal not found"));

        ActionPlan actionPlan = new ActionPlan();
        actionPlan.setGoal(goal);
        actionPlan.setTask(request.task().trim());
        actionPlan.setPriority(request.priority() == null ? ActionPriority.MEDIUM : request.priority());
        actionPlan.setStatus(request.status() == null ? ActionStatus.NOT_STARTED : request.status());
        actionPlan.setDueDate(request.dueDate());
        Integer sortOrder = request.sortOrder();
        actionPlan.setSortOrder(sortOrder == null ? 0 : sortOrder);
        if (actionPlan.getStatus() == ActionStatus.COMPLETED) {
            actionPlan.setCompletedAt(Instant.now());
        }

        ActionPlan savedActionPlan = actionPlanRepository.save(actionPlan);
        return toResponse(savedActionPlan);
    }

    @Transactional
    public ActionPlanResponse update(Integer actionPlanId, UpdateActionPlanRequest request) {
        ActionPlan actionPlan = actionPlanRepository.findById(actionPlanId)
                .orElseThrow(() -> new NotFoundException("Action plan not found"));

        actionPlan.setTask(request.task().trim());
        actionPlan.setPriority(request.priority() == null ? ActionPriority.MEDIUM : request.priority());
        actionPlan.setStatus(request.status() == null ? ActionStatus.NOT_STARTED : request.status());
        actionPlan.setDueDate(request.dueDate());
        Integer sortOrder = request.sortOrder();
        actionPlan.setSortOrder(sortOrder == null ? 0 : sortOrder);

        if (actionPlan.getStatus() == ActionStatus.COMPLETED) {
            if (actionPlan.getCompletedAt() == null) {
                actionPlan.setCompletedAt(Instant.now());
            }
        } else {
            actionPlan.setCompletedAt(null);
        }

        ActionPlan savedActionPlan = actionPlanRepository.save(actionPlan);
        return toResponse(savedActionPlan);
    }

    @Transactional
    public ActionPlanResponse updateStatus(Integer actionPlanId, ActionStatus status) {
        ActionPlan actionPlan = actionPlanRepository.findById(actionPlanId)
                .orElseThrow(() -> new NotFoundException("Action plan not found"));

        ActionStatus resolvedStatus = status == null ? ActionStatus.NOT_STARTED : status;
        actionPlan.setStatus(resolvedStatus);
        if (resolvedStatus == ActionStatus.COMPLETED) {
            if (actionPlan.getCompletedAt() == null) {
                actionPlan.setCompletedAt(Instant.now());
            }
        } else {
            actionPlan.setCompletedAt(null);
        }

        ActionPlan savedActionPlan = actionPlanRepository.save(actionPlan);
        return toResponse(savedActionPlan);
    }

    @Transactional
    public void delete(Integer actionPlanId) {
        if (!actionPlanRepository.existsById(actionPlanId)) {
            throw new NotFoundException("Action plan not found");
        }
        actionPlanRepository.deleteById(actionPlanId);
    }

    private ActionPlanResponse toResponse(ActionPlan actionPlan) {
        return new ActionPlanResponse(
                actionPlan.getId(),
                actionPlan.getGoal().getId(),
                actionPlan.getGoal().getUser().getId(),
                actionPlan.getTask(),
                actionPlan.getPriority(),
                actionPlan.getStatus(),
                actionPlan.getDueDate(),
                actionPlan.getSortOrder(),
                actionPlan.getCreatedAt(),
                actionPlan.getUpdatedAt(),
                actionPlan.getCompletedAt());
    }
}
