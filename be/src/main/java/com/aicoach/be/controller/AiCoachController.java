package com.aicoach.be.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aicoach.be.dto.common.ApiResponse;
import com.aicoach.be.service.AiCoachService;
import com.aicoach.be.service.SkillService;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
public class AiCoachController {

    private static final Logger logger = LoggerFactory.getLogger(AiCoachController.class);

    private final AiCoachService aiCoachService;
    private final SkillService skillService;

    public AiCoachController(AiCoachService aiCoachService, SkillService skillService) {
        this.aiCoachService = aiCoachService;
        this.skillService = skillService;
    }

    @PostMapping("/suggest-goals")
    public ResponseEntity<ApiResponse<String>> suggestGoals(
            @RequestParam Integer userId,
            @RequestBody Map<String, String> request) {
        try {
            logger.info("AI suggest goals request for user: {}", userId);

            // Validate request
            if (request == null || !request.containsKey("desiredGoal")) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse<>("Missing 'desiredGoal' in request body", null));
            }

            String desiredGoal = request.get("desiredGoal");
            if (desiredGoal == null || desiredGoal.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse<>("Desired goal cannot be empty", null));
            }

            // Get user skills
            String currentSkills = skillService.getUserSkillsSummary(userId);
            if (currentSkills == null || currentSkills.equals("No skills recorded yet")) {
                return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED)
                        .body(new ApiResponse<>("Please add your skills first before getting AI suggestions", null));
            }

            logger.debug("User skills: {}", currentSkills);
            logger.debug("Desired goal: {}", desiredGoal);

            // Call AI service
            String aiResponse = aiCoachService.suggestSmartGoals(currentSkills, desiredGoal);
            
            logger.info("AI suggestions generated successfully for user: {}", userId);
            return ResponseEntity.ok(new ApiResponse<>("AI suggestions generated successfully", aiResponse));

        } catch (IllegalArgumentException e) {
            logger.warn("Invalid input for suggest goals: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (IllegalStateException e) {
            logger.error("Configuration error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (RuntimeException e) {
            logger.error("Error generating AI suggestions: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("Failed to generate AI suggestions: " + e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Unexpected error in suggest goals: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("An unexpected error occurred. Please try again later.", null));
        }
    }

    @PostMapping("/suggest-actions")
    public ResponseEntity<ApiResponse<String>> suggestActions(
            @RequestParam Integer userId,
            @RequestBody Map<String, String> request) {
        try {
            logger.info("AI suggest actions request for user: {}", userId);

            // Validate request
            if (request == null || !request.containsKey("goalTitle")) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse<>("Missing 'goalTitle' in request body", null));
            }

            String goalTitle = request.get("goalTitle");
            if (goalTitle == null || goalTitle.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse<>("Goal title cannot be empty", null));
            }

            String goalDescription = request.getOrDefault("goalDescription", "");

            // Get user skills
            String currentSkills = skillService.getUserSkillsSummary(userId);
            if (currentSkills == null || currentSkills.equals("No skills recorded yet")) {
                return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED)
                        .body(new ApiResponse<>("Please add your skills first before getting AI suggestions", null));
            }

            logger.debug("User skills: {}", currentSkills);
            logger.debug("Goal: {} - {}", goalTitle, goalDescription);

            // Call AI service
            String aiResponse = aiCoachService.suggestActionPlans(currentSkills, goalTitle, goalDescription);
            
            logger.info("AI action plan generated successfully for user: {}", userId);
            return ResponseEntity.ok(new ApiResponse<>("AI action plan generated successfully", aiResponse));

        } catch (IllegalArgumentException e) {
            logger.warn("Invalid input for suggest actions: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (IllegalStateException e) {
            logger.error("Configuration error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (RuntimeException e) {
            logger.error("Error generating action plan: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("Failed to generate action plan: " + e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Unexpected error in suggest actions: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("An unexpected error occurred. Please try again later.", null));
        }
    }

    @PostMapping("/validate-goal")
    public ResponseEntity<ApiResponse<String>> validateGoal(
            @RequestParam Integer userId,
            @RequestBody Map<String, String> request) {
        try {
            logger.info("AI validate goal request for user: {}", userId);

            // Validate request
            if (request == null || !request.containsKey("goalTitle")) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse<>("Missing 'goalTitle' in request body", null));
            }

            String goalTitle = request.get("goalTitle");
            if (goalTitle == null || goalTitle.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse<>("Goal title cannot be empty", null));
            }

            String targetDate = request.getOrDefault("targetDate", "");

            // Get user skills
            String currentSkills = skillService.getUserSkillsSummary(userId);
            if (currentSkills == null || currentSkills.equals("No skills recorded yet")) {
                return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED)
                        .body(new ApiResponse<>("Please add your skills first before validating goals", null));
            }

            logger.debug("User skills: {}", currentSkills);
            logger.debug("Validating goal: {} with target date: {}", goalTitle, targetDate);

            // Call AI service
            String aiResponse = aiCoachService.validateGoalAchievability(currentSkills, goalTitle, targetDate);
            
            logger.info("Goal validation completed for user: {}", userId);
            return ResponseEntity.ok(new ApiResponse<>("Goal validation completed", aiResponse));

        } catch (IllegalArgumentException e) {
            logger.warn("Invalid input for validate goal: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (IllegalStateException e) {
            logger.error("Configuration error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (RuntimeException e) {
            logger.error("Error validating goal: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("Failed to validate goal: " + e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Unexpected error in validate goal: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("An unexpected error occurred. Please try again later.", null));
        }
    }

    @PostMapping("/dashboard-insights")
    public ResponseEntity<ApiResponse<String>> getDashboardInsights(
            @RequestParam Integer userId,
            @RequestBody Map<String, Integer> stats) {
        try {
            logger.info("AI dashboard insights request for user: {}", userId);

            // Get user skills
            String currentSkills = skillService.getUserSkillsSummary(userId);
            if (currentSkills == null || currentSkills.equals("No skills recorded yet")) {
                return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED)
                        .body(new ApiResponse<>("Please add your skills first before getting insights", null));
            }

            int activeGoals = stats.getOrDefault("activeGoals", 0);
            int completedGoals = stats.getOrDefault("completedGoals", 0);
            int pendingActions = stats.getOrDefault("pendingActions", 0);

            logger.debug("User skills: {}", currentSkills);
            logger.debug("Stats - Active: {}, Completed: {}, Pending: {}", activeGoals, completedGoals, pendingActions);

            // Call AI service
            String aiResponse = aiCoachService.analyzeDashboard(currentSkills, activeGoals, completedGoals, pendingActions);
            
            logger.info("Dashboard insights generated for user: {}", userId);
            return ResponseEntity.ok(new ApiResponse<>("Dashboard insights generated", aiResponse));

        } catch (IllegalArgumentException e) {
            logger.warn("Invalid input for dashboard insights: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (IllegalStateException e) {
            logger.error("Configuration error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiResponse<>(e.getMessage(), null));
        } catch (RuntimeException e) {
            logger.error("Error generating insights: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("Failed to generate insights: " + e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Unexpected error in dashboard insights: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>("An unexpected error occurred. Please try again later.", null));
        }
    }
}
