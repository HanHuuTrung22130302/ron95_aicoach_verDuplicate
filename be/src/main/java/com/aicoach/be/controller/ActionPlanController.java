package com.aicoach.be.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aicoach.be.dto.action.ActionPlanResponse;
import com.aicoach.be.dto.action.CreateActionPlanRequest;
import com.aicoach.be.dto.action.UpdateActionPlanRequest;
import com.aicoach.be.dto.common.ApiResponse;
import com.aicoach.be.exception.ApiException;
import com.aicoach.be.model.ActionStatus;
import com.aicoach.be.service.ActionPlanService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/action-plans")
public class ActionPlanController {

    private final ActionPlanService actionPlanService;

    public ActionPlanController(ActionPlanService actionPlanService) {
        this.actionPlanService = actionPlanService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ActionPlanResponse>>> getAll(
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) Integer goalId) {
        if (goalId != null) {
            List<ActionPlanResponse> actionPlans = actionPlanService.getByGoalId(goalId);
            return ResponseEntity.ok(new ApiResponse<>("Action plans fetched successfully", actionPlans));
        }

        if (userId != null) {
            List<ActionPlanResponse> actionPlans = actionPlanService.getByUserId(userId);
            return ResponseEntity.ok(new ApiResponse<>("Action plans fetched successfully", actionPlans));
        }

        throw new ApiException(HttpStatus.BAD_REQUEST, "Please provide either userId or goalId");
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ActionPlanResponse>> create(
            @RequestParam Integer goalId,
            @Valid @RequestBody CreateActionPlanRequest request) {
        ActionPlanResponse created = actionPlanService.create(goalId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>("Action plan created successfully", created));
    }

    @PutMapping("/{actionPlanId}")
    public ResponseEntity<ApiResponse<ActionPlanResponse>> update(
            @PathVariable Integer actionPlanId,
            @Valid @RequestBody UpdateActionPlanRequest request) {
        ActionPlanResponse updated = actionPlanService.update(actionPlanId, request);
        return ResponseEntity.ok(new ApiResponse<>("Action plan updated successfully", updated));
    }

    @PatchMapping("/{actionPlanId}/status")
    public ResponseEntity<ApiResponse<ActionPlanResponse>> updateStatus(
            @PathVariable Integer actionPlanId,
            @RequestParam ActionStatus status) {
        ActionPlanResponse updated = actionPlanService.updateStatus(actionPlanId, status);
        return ResponseEntity.ok(new ApiResponse<>("Action plan status updated successfully", updated));
    }

    @DeleteMapping("/{actionPlanId}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer actionPlanId) {
        actionPlanService.delete(actionPlanId);
        return ResponseEntity.ok(new ApiResponse<>("Action plan deleted successfully", null));
    }
}
