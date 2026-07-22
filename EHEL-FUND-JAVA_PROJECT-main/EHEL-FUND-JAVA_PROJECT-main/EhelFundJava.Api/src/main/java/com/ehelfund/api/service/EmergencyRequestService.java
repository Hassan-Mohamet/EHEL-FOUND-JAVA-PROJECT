package com.ehelfund.api.service;

import com.ehelfund.api.dto.EmergencyRequestRequest;
import com.ehelfund.api.dto.EmergencyRequestResponse;
import com.ehelfund.api.enums.RequestStatus;
import com.ehelfund.api.model.EmergencyRequest;
import com.ehelfund.api.model.Member;
import com.ehelfund.api.repository.EmergencyRequestRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class EmergencyRequestService {

    private final EmergencyRequestRepository emergencyRequestRepository;
    private final MemberService memberService;

    public EmergencyRequestService(
            EmergencyRequestRepository emergencyRequestRepository,
            MemberService memberService
    ) {
        this.emergencyRequestRepository = emergencyRequestRepository;
        this.memberService = memberService;
    }

    @Transactional(readOnly = true)
    public List<EmergencyRequestResponse> getAllRequests() {
        return emergencyRequestRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public EmergencyRequestResponse getRequestById(Long id) {
        EmergencyRequest emergencyRequest =
                findRequestEntityById(id);

        return mapToResponse(emergencyRequest);
    }

    @Transactional(readOnly = true)
    public List<EmergencyRequestResponse> getRequestsByMemberId(
            Long memberId
    ) {
        memberService.findMemberEntityById(memberId);

        return emergencyRequestRepository.findByMemberId(memberId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EmergencyRequestResponse> getRequestsByStatus(
            RequestStatus status
    ) {
        return emergencyRequestRepository.findByStatus(status)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public EmergencyRequestResponse createRequest(
            EmergencyRequestRequest request
    ) {
        Member member = memberService.findMemberEntityById(
                request.getMemberId()
        );

        EmergencyRequest emergencyRequest =
                new EmergencyRequest();

        emergencyRequest.setMember(member);
        emergencyRequest.setAmount(request.getAmount());
        emergencyRequest.setReason(request.getReason().trim());

        if (request.getRequestDate() != null) {
            emergencyRequest.setRequestDate(
                    request.getRequestDate()
            );
        } else {
            emergencyRequest.setRequestDate(
                    LocalDate.now()
            );
        }

        emergencyRequest.setStatus(request.getStatus());

        EmergencyRequest savedRequest =
                emergencyRequestRepository.save(emergencyRequest);

        return mapToResponse(savedRequest);
    }

    public EmergencyRequestResponse updateRequest(
            Long id,
            EmergencyRequestRequest request
    ) {
        EmergencyRequest emergencyRequest =
                findRequestEntityById(id);

        Member member = memberService.findMemberEntityById(
                request.getMemberId()
        );

        emergencyRequest.setMember(member);
        emergencyRequest.setAmount(request.getAmount());
        emergencyRequest.setReason(request.getReason().trim());
        emergencyRequest.setStatus(request.getStatus());

        if (request.getRequestDate() != null) {
            emergencyRequest.setRequestDate(
                    request.getRequestDate()
            );
        }

        EmergencyRequest updatedRequest =
                emergencyRequestRepository.save(emergencyRequest);

        return mapToResponse(updatedRequest);
    }

    public void deleteRequest(Long id) {
        EmergencyRequest emergencyRequest =
                findRequestEntityById(id);

        emergencyRequestRepository.delete(emergencyRequest);
    }

    private EmergencyRequest findRequestEntityById(Long id) {
        return emergencyRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Emergency request not found with ID: " + id
                ));
    }

    private EmergencyRequestResponse mapToResponse(
            EmergencyRequest emergencyRequest
    ) {
        Member member = emergencyRequest.getMember();

        return new EmergencyRequestResponse(
                emergencyRequest.getId(),
                member.getId(),
                member.getFullName(),
                emergencyRequest.getAmount(),
                emergencyRequest.getReason(),
                emergencyRequest.getRequestDate(),
                emergencyRequest.getStatus(),
                emergencyRequest.getCreatedAt(),
                emergencyRequest.getUpdatedAt()
        );
    }
}