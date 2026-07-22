package com.ehelfund.api.controller;

import com.ehelfund.api.dto.MemberRequest;
import com.ehelfund.api.dto.MemberResponse;
import com.ehelfund.api.enums.MemberStatus;
import com.ehelfund.api.service.MemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/members")
public class MembersController {

    private final MemberService memberService;

    public MembersController(MemberService memberService) {
        this.memberService = memberService;
    }

    @GetMapping
    public ResponseEntity<List<MemberResponse>> getAllMembers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) MemberStatus status
    ) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(
                    memberService.searchMembers(search.trim())
            );
        }

        if (status != null) {
            return ResponseEntity.ok(
                    memberService.getMembersByStatus(status)
            );
        }

        return ResponseEntity.ok(memberService.getAllMembers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MemberResponse> getMemberById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                memberService.getMemberById(id)
        );
    }

    @PostMapping
    public ResponseEntity<MemberResponse> createMember(
            @Valid @RequestBody MemberRequest request
    ) {
        MemberResponse createdMember =
                memberService.createMember(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdMember);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MemberResponse> updateMember(
            @PathVariable Long id,
            @Valid @RequestBody MemberRequest request
    ) {
        return ResponseEntity.ok(
                memberService.updateMember(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMember(
            @PathVariable Long id
    ) {
        memberService.deleteMember(id);

        return ResponseEntity.noContent().build();
    }
}