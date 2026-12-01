package edu.tit.campuscare.controller;

import edu.tit.campuscare.dto.ApiResponse;
import edu.tit.campuscare.dto.ComplaintDtos.*;
import edu.tit.campuscare.model.User;
import edu.tit.campuscare.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
public class FacultyController {

    private final ComplaintService complaintService;

    public FacultyController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/assigned")
    public ApiResponse<List<ComplaintResponseDto>> getAssignedComplaints(Authentication auth) {
        User faculty = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok(complaintService.getAssignedToFaculty(faculty));
    }

    @PatchMapping("/complaints/{id}/status")
    public ApiResponse<ComplaintResponseDto> updateAssignedStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest req,
            Authentication auth
    ) {
        User faculty = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok("Complaint status updated", complaintService.updateStatus(id, req, faculty));
    }
}
