package com.aicoach.be.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aicoach.be.model.SkillType;

@Repository
public interface SkillTypeRepository extends JpaRepository<SkillType, Integer> {
    List<SkillType> findByIsActiveTrueOrderBySortOrderAsc();
}
