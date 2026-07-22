package com.ehelfund.api.controller;

import com.ehelfund.api.dto.EmergencyRequestRequest;
import com.ehelfund.api.dto.EmergencyRequestResponse;
import com.ehelfund.api.enums.RequestStatus;
import com.ehelfund.api.service.EmergencyRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class RequestsController {

    private final EmergencyRequestService emergencyRequestService;

    public RequestsController(
            EmergencyRequestService emergencyRequestService
    ) {
        this.emergencyRequestService = emergencyRequestService;
    }

    @GetMapping
    public ResponseEntity<List<EmergencyRequestResponse>> getAllRequests(
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false) RequestStatus status
    ) {
        if (memberId != null) {
            return ResponseEntity.ok(
                    emergencyRequestService.getRequestsByMemberId(memberId)
            );
        }

        if (status != null) {
            return ResponseEntity.ok(
                    emergencyRequestService.getRequestsByStatus(status)
            );
        }

        return ResponseEntity.ok(
                emergencyRequestService.getAllRequests()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmergencyRequestResponse> getRequestById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                emergencyRequestService.getRequestById(id)
        );
    }

    @PostMapping
    public ResponseEntity<EmergencyRequestResponse> createRequest(
            @Valid @RequestBody EmergencyRequestRequest request
    ) {
        EmergencyRequestResponse createdRequest =
                emergencyRequestService.createRequest(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdRequest);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmergencyRequestResponse> updateRequest(
            @PathVariable Long id,
            @Valid @RequestBody EmergencyRequestRequest request
    ) {
        return ResponseEntity.ok(
                emergencyRequestService.updateRequest(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRequest(
            @PathVariable Long id
    ) {
        emergencyRequestService.deleteRequest(id);

        return ResponseEntity.noContent().build();
    }
}