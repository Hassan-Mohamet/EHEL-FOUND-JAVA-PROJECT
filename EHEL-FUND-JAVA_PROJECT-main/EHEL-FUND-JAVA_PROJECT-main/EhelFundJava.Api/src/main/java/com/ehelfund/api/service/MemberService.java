package com.ehelfund.api.service;

import com.ehelfund.api.dto.MemberRequest;
import com.ehelfund.api.dto.MemberResponse;
import com.ehelfund.api.enums.MemberStatus;
import com.ehelfund.api.model.Member;
import com.ehelfund.api.repository.MemberRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MemberService {

    private final MemberRepository memberRepository;

    public MemberService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> getAllMembers() {
        return memberRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MemberResponse getMemberById(Long id) {
        Member member = findMemberEntityById(id);

        return mapToResponse(member);
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> searchMembers(String fullName) {
        return memberRepository
                .findByFullNameContainingIgnoreCase(fullName)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> getMembersByStatus(
            MemberStatus status
    ) {
        return memberRepository
                .findByStatus(status)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public MemberResponse createMember(
            MemberRequest request
    ) {
        Member member = new Member();

        updateEntity(member, request);

        Member savedMember =
                memberRepository.save(member);

        return mapToResponse(savedMember);
    }

    public MemberResponse updateMember(
            Long id,
            MemberRequest request
    ) {
        Member member = findMemberEntityById(id);

        updateEntity(member, request);

        Member updatedMember =
                memberRepository.save(member);

        return mapToResponse(updatedMember);
    }

    public void deleteMember(Long id) {
        Member member = findMemberEntityById(id);

        memberRepository.delete(member);
    }

    @Transactional(readOnly = true)
    public Member findMemberEntityById(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(
                        () -> new EntityNotFoundException(
                                "Member not found with ID: " + id
                        )
                );
    }

    private void updateEntity(
            Member member,
            MemberRequest request
    ) {
        member.setFullName(
                request.getFullName().trim()
        );

        member.setPhone(
                normalizeOptionalText(
                        request.getPhone()
                )
        );

        member.setClan(
                request.getClan().trim()
        );

        member.setSubClan(
                normalizeOptionalText(
                        request.getSubClan()
                )
        );

        member.setGender(
                request.getGender()
        );

        member.setAddress(
                normalizeOptionalText(
                        request.getAddress()
                )
        );

        member.setStatus(
                request.getStatus()
        );
    }

    private MemberResponse mapToResponse(Member member) {
        return new MemberResponse(
                member.getId(),
                member.getFullName(),
                member.getPhone(),
                member.getClan(),
                member.getSubClan(),
                member.getGender(),
                member.getAddress(),
                member.getStatus(),
                member.getCreatedAt(),
                member.getUpdatedAt()
        );
    }

    private String normalizeOptionalText(
            String value
    ) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}