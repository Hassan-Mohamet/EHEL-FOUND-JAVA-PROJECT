package com.ehelfund.api.repository;

import com.ehelfund.api.enums.ContributionStatus;
import com.ehelfund.api.model.Contribution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContributionRepository extends JpaRepository<Contribution, Long> {

    List<Contribution> findByMemberId(Long memberId);

    List<Contribution> findByStatus(ContributionStatus status);

    List<Contribution> findByYear(Integer year);

}