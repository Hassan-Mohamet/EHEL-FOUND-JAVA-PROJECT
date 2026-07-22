package com.ehelfund.api.repository;

import com.ehelfund.api.enums.RequestStatus;
import com.ehelfund.api.model.EmergencyRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmergencyRequestRepository extends JpaRepository<EmergencyRequest, Long> {

    List<EmergencyRequest> findByMemberId(Long memberId);

    List<EmergencyRequest> findByStatus(RequestStatus status);

}