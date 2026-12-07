package edu.tit.campuscare.controller;

import edu.tit.campuscare.dto.AdminDtos.*;
import edu.tit.campuscare.dto.ApiResponse;
import edu.tit.campuscare.dto.AuthDtos.UserSummary;
import edu.tit.campuscare.dto.ComplaintDtos.*;
import edu.tit.campuscare.model.*;
import edu.tit.campuscare.service.AdminService;
import edu.tit.campuscare.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ComplaintService complaintService;
    private final AdminService adminService;

    public AdminController(ComplaintService complaintService, AdminService adminService) {
        this.complaintService = complaintService;
        this.adminService = adminService;
    }

    @GetMapping("/complaints")
    public ApiResponse<List<ComplaintResponseDto>> allComplaints(
            @RequestParam(required = false) ComplaintMode mode,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) String search,
            Authentication auth
    ) {
        User admin = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok(complaintService.getCampusFeed(mode, categoryId, status, priority, search, admin));
    }

    @PostMapping("/complaints/{id}/assign")
    public ApiResponse<ComplaintResponseDto> assignComplaint(
            @PathVariable Long id,
            @Valid @RequestBody AssignComplaintRequest req,
            Authentication auth
    ) {
        User admin = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok("Complaint assigned successfully", complaintService.assignComplaint(id, req, admin));
    }

    @PatchMapping("/complaints/{id}/status")
    public ApiResponse<ComplaintResponseDto> updateComplaintStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest req,
            Authentication auth
    ) {
        User admin = complaintService.requireUserByEmail(auth.getName());
        return ApiResponse.ok("Complaint status updated", complaintService.updateStatus(id, req, admin));
    }

    @GetMapping("/users")
    public ApiResponse<List<UserSummary>> listUsers() {
        return ApiResponse.ok(adminService.listUsers());
    }

    @GetMapping("/staff")
    public ApiResponse<List<UserSummary>> listStaff() {
        return ApiResponse.ok(adminService.listFacultyAndStaff());
    }

    @PostMapping("/users")
    public ResponseEntity<ApiResponse<UserSummary>> createUser(@Valid @RequestBody CreateUserRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("User created", adminService.createUser(req)));
    }

    @PatchMapping("/users/{id}/toggle")
    public ApiResponse<UserSummary> toggleUser(@PathVariable Long id) {
        return ApiResponse.ok("User status updated", adminService.toggleUserStatus(id));
    }

    @PatchMapping("/users/{id}")
    public ApiResponse<UserSummary> updateUser(
            @PathVariable Long id,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String designation
    ) {
        return ApiResponse.ok("User updated", adminService.updateUserRoleOrDept(id, role, departmentId, designation));
    }

    @DeleteMapping("/users/{id}")
    public ApiResponse<Void> deleteUser(@PathVariable Long id, Authentication auth) {
        User currentAdmin = complaintService.requireUserByEmail(auth.getName());
        adminService.deleteUser(id, currentAdmin);
        return ApiResponse.ok("User account deleted successfully", null);
    }

    @DeleteMapping("/complaints/{id}")
    public ApiResponse<Void> deleteComplaint(@PathVariable Long id) {
        adminService.deleteComplaint(id);
        return ApiResponse.ok("Complaint record deleted successfully", null);
    }

    @GetMapping("/categories")
    public ApiResponse<List<ComplaintCategory>> listCategories() {
        return ApiResponse.ok(adminService.listAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<ComplaintCategory>> createCategory(@Valid @RequestBody CategoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Category created", adminService.createCategory(req)));
    }

    @PatchMapping("/categories/{id}")
    public ApiResponse<ComplaintCategory> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        return ApiResponse.ok("Category updated", adminService.updateCategory(id, req));
    }

    @PatchMapping("/categories/{id}/toggle")
    public ApiResponse<ComplaintCategory> toggleCategory(@PathVariable Long id) {
        return ApiResponse.ok("Category toggled", adminService.toggleCategoryActive(id));
    }

    @GetMapping("/departments")
    public ApiResponse<List<Department>> listDepartments() {
        return ApiResponse.ok(adminService.listDepartments());
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiResponse<Department>> createDepartment(@Valid @RequestBody DepartmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Department created", adminService.createDepartment(req)));
    }

    @GetMapping("/analytics")
    public ApiResponse<AnalyticsDto> analytics() {
        return ApiResponse.ok(adminService.getAnalytics());
    }
}
