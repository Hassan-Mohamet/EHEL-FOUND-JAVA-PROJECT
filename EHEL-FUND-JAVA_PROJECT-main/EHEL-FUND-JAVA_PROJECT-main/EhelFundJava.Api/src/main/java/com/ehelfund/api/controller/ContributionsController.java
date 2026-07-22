package com.ehelfund.api.controller;

import com.ehelfund.api.dto.ContributionRequest;
import com.ehelfund.api.dto.ContributionResponse;
import com.ehelfund.api.enums.ContributionStatus;
import com.ehelfund.api.service.ContributionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contributions")
public class ContributionsController {

    private final ContributionService contributionService;

    public ContributionsController(
            ContributionService contributionService
    ) {
        this.contributionService = contributionService;
    }

    @GetMapping
    public ResponseEntity<List<ContributionResponse>>
    getAllContributions(
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false)
            ContributionStatus status,
            @RequestParam(required = false) Integer year
    ) {
        if (memberId != null) {
            return ResponseEntity.ok(
                    contributionService
                            .getContributionsByMemberId(memberId)
            );
        }

        if (status != null) {
            return ResponseEntity.ok(
                    contributionService
                            .getContributionsByStatus(status)
            );
        }

        if (year != null) {
            return ResponseEntity.ok(
                    contributionService
                            .getContributionsByYear(year)
            );
        }

        return ResponseEntity.ok(
                contributionService.getAllContributions()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContributionResponse>
    getContributionById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                contributionService.getContributionById(id)
        );
    }

    @PostMapping
    public ResponseEntity<ContributionResponse>
    createContribution(
            @Valid @RequestBody ContributionRequest request
    ) {
        ContributionResponse createdContribution =
                contributionService.createContribution(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdContribution);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContributionResponse>
    updateContribution(
            @PathVariable Long id,
            @Valid @RequestBody ContributionRequest request
    ) {
        return ResponseEntity.ok(
                contributionService.updateContribution(
                        id,
                        request
                )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteContribution(
            @PathVariable Long id
    ) {
        contributionService.deleteContribution(id);

        return ResponseEntity.noContent().build();
    }
}