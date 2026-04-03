package com.aicoach.be.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.aicoach.be.model.ActionPlan;

public interface ActionPlanRepository extends JpaRepository<ActionPlan, Integer> {

    List<ActionPlan> findByGoalIdOrderByDueDateAscIdAsc(Integer goalId);

    List<ActionPlan> findByGoalUserIdOrderByDueDateAscIdAsc(Integer userId);
}
