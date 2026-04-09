package com.aicoach.be.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aicoach.be.model.Skill;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Integer> {
    List<Skill> findByUserIdOrderBySkillType_SortOrderAsc(Integer userId);
    
    Optional<Skill> findByUserIdAndSkillTypeSkillTypeId(Integer userId, Integer skillTypeId);
    
    boolean existsByUserIdAndSkillTypeSkillTypeId(Integer userId, Integer skillTypeId);
}
