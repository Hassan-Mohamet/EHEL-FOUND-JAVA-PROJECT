package com.ehelfund.api.service;

import com.ehelfund.api.dto.ContributionRequest;
import com.ehelfund.api.dto.ContributionResponse;
import com.ehelfund.api.enums.ContributionStatus;
import com.ehelfund.api.model.Contribution;
import com.ehelfund.api.model.Member;
import com.ehelfund.api.repository.ContributionRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class ContributionService {

    private final ContributionRepository contributionRepository;
    private final MemberService memberService;

    public ContributionService(
            ContributionRepository contributionRepository,
            MemberService memberService
    ) {
        this.contributionRepository = contributionRepository;
        this.memberService = memberService;
    }

    @Transactional(readOnly = true)
    public List<ContributionResponse> getAllContributions() {
        return contributionRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ContributionResponse getContributionById(Long id) {
        Contribution contribution = findContributionEntityById(id);
        return mapToResponse(contribution);
    }

    @Transactional(readOnly = true)
    public List<ContributionResponse> getContributionsByMemberId(
            Long memberId
    ) {
        memberService.findMemberEntityById(memberId);

        return contributionRepository.findByMemberId(memberId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ContributionResponse> getContributionsByStatus(
            ContributionStatus status
    ) {
        return contributionRepository.findByStatus(status)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ContributionResponse> getContributionsByYear(Integer year) {
        return contributionRepository.findByYear(year)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ContributionResponse createContribution(
            ContributionRequest request
    ) {
        Member member = memberService.findMemberEntityById(
                request.getMemberId()
        );

        Contribution contribution = new Contribution();

        updateEntity(contribution, member, request);

        Contribution savedContribution =
                contributionRepository.save(contribution);

        return mapToResponse(savedContribution);
    }

    public ContributionResponse updateContribution(
            Long id,
            ContributionRequest request
    ) {
        Contribution contribution = findContributionEntityById(id);

        Member member = memberService.findMemberEntityById(
                request.getMemberId()
        );

        updateEntity(contribution, member, request);

        Contribution updatedContribution =
                contributionRepository.save(contribution);

        return mapToResponse(updatedContribution);
    }

    public void deleteContribution(Long id) {
        Contribution contribution = findContributionEntityById(id);
        contributionRepository.delete(contribution);
    }

    private Contribution findContributionEntityById(Long id) {
        return contributionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Contribution not found with ID: " + id
                ));
    }

    private void updateEntity(
            Contribution contribution,
            Member member,
            ContributionRequest request
    ) {
        contribution.setMember(member);
        contribution.setAmount(request.getAmount());
        contribution.setMonth(request.getMonth());
        contribution.setYear(request.getYear());
        contribution.setStatus(request.getStatus());

        if (
                request.getStatus() == ContributionStatus.PAID
                        && request.getPaymentDate() == null
        ) {
            contribution.setPaymentDate(LocalDate.now());
        } else {
            contribution.setPaymentDate(request.getPaymentDate());
        }
    }

    private ContributionResponse mapToResponse(
            Contribution contribution
    ) {
        Member member = contribution.getMember();

        return new ContributionResponse(
                contribution.getId(),
                member.getId(),
                member.getFullName(),
                contribution.getAmount(),
                contribution.getMonth(),
                contribution.getYear(),
                contribution.getPaymentDate(),
                contribution.getStatus(),
                contribution.getCreatedAt(),
                contribution.getUpdatedAt()
        );
    }
}