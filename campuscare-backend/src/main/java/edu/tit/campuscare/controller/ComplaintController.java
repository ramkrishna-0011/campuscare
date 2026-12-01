package edu.tit.campuscare.controller;

import edu.tit.campuscare.dto.ApiResponse;
import edu.tit.campuscare.dto.ComplaintDtos.*;
import edu.tit.campuscare.model.*;
import edu.tit.campuscare.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/feed")
    public ApiResponse<List<ComplaintResponseDto>> getFeed(
            @RequestParam(required = false) ComplaintMode mode,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) String search,
            Authentication auth
    ) {
        User viewer = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok(complaintService.getCampusFeed(mode, categoryId, status, priority, search, viewer));
    }

    @GetMapping("/my")
    public ApiResponse<List<ComplaintResponseDto>> getMyComplaints(
            @RequestParam(required = false) ComplaintMode mode,
            Authentication auth
    ) {
        User submitter = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok(complaintService.getMyComplaints(submitter, mode));
    }

    @GetMapping("/track/{trackingCode}")
    public ApiResponse<ComplaintResponseDto> trackByCode(@PathVariable String trackingCode, Authentication auth) {
        User viewer = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok(complaintService.trackByCode(trackingCode, viewer));
    }

    @GetMapping("/{id}")
    public ApiResponse<ComplaintResponseDto> getOne(@PathVariable Long id, Authentication auth) {
        User viewer = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok(complaintService.getById(id, viewer));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> create(
            @Valid @RequestBody CreateComplaintRequest req,
            Authentication auth
    ) {
        User submitter = complaintService.requireUserByEmail(auth.getName());
        ComplaintResponseDto created = complaintService.createComplaint(req, submitter);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Submitted successfully! Tracking ID: " + created.getTrackingCode(), created));
    }

    @PostMapping("/{id}/upvote")
    public ApiResponse<ComplaintResponseDto> toggleUpvote(@PathVariable Long id, Authentication auth) {
        User user = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok("Vote updated", complaintService.toggleUpvote(id, user));
    }

    @PostMapping("/{id}/feedback")
    public ApiResponse<ComplaintResponseDto> submitFeedback(
            @PathVariable Long id,
            @Valid @RequestBody FeedbackRequest req,
            Authentication auth
    ) {
        User student = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok("Thank you for your feedback!", complaintService.submitFeedback(id, req, student));
    }
}
