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
import com.aicoach.be.dto.goal.CreateSmartGoalRequest;
import com.aicoach.be.dto.goal.SmartGoalResponse;
import com.aicoach.be.dto.goal.UpdateSmartGoalRequest;
import com.aicoach.be.service.SmartGoalService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/goals")
public class SmartGoalController {

    private final SmartGoalService smartGoalService;

    public SmartGoalController(SmartGoalService smartGoalService) {
        this.smartGoalService = smartGoalService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<SmartGoalResponse>>> getByUserId(@RequestParam Integer userId) {
        List<SmartGoalResponse> goals = smartGoalService.getByUserId(userId);
        return ResponseEntity.ok(new ApiResponse<>("Goals fetched successfully", goals));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SmartGoalResponse>> create(
            @RequestParam Integer userId,
            @Valid @RequestBody CreateSmartGoalRequest request) {
        SmartGoalResponse created = smartGoalService.create(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>("Goal created successfully", created));
    }

    @PutMapping("/{goalId}")
    public ResponseEntity<ApiResponse<SmartGoalResponse>> update(
            @PathVariable Integer goalId,
            @Valid @RequestBody UpdateSmartGoalRequest request) {
        SmartGoalResponse updated = smartGoalService.update(goalId, request);
        return ResponseEntity.ok(new ApiResponse<>("Goal updated successfully", updated));
    }

    @DeleteMapping("/{goalId}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer goalId) {
        smartGoalService.delete(goalId);
        return ResponseEntity.ok(new ApiResponse<>("Goal deleted successfully", null));
    }
}
