package edu.tit.campuscare.dto;

import edu.tit.campuscare.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import java.util.Map;

public class AdminDtos {

    public static class CreateUserRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        @Pattern(
                regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
                message = "Please enter a valid email address"
        )
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        @NotNull
        private Role role;
        private String rollOrEmployeeId;
        private String designation;

        @Pattern(
                regexp = "^$|^(?:\\+91[- ]?)?[6-9][0-9]{9}$",
                message = "Invalid Phone Number. Enter a valid 10-digit Indian mobile number"
        )
        private String phone;
        private Long departmentId;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public Role getRole() { return role; }
        public void setRole(Role role) { this.role = role; }
        public String getRollOrEmployeeId() { return rollOrEmployeeId; }
        public void setRollOrEmployeeId(String rollOrEmployeeId) { this.rollOrEmployeeId = rollOrEmployeeId; }
        public String getDesignation() { return designation; }
        public void setDesignation(String designation) { this.designation = designation; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    }

    public static class CategoryRequest {
        @NotBlank
        private String name;
        private String slug;
        private String description;
        private int defaultSlaHours = 48;
        private Long defaultDepartmentId;
        private Boolean active;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public int getDefaultSlaHours() { return defaultSlaHours; }
        public void setDefaultSlaHours(int defaultSlaHours) { this.defaultSlaHours = defaultSlaHours; }
        public Long getDefaultDepartmentId() { return defaultDepartmentId; }
        public void setDefaultDepartmentId(Long defaultDepartmentId) { this.defaultDepartmentId = defaultDepartmentId; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class DepartmentRequest {
        @NotBlank
        private String name;
        @NotBlank
        private String code;
        private String description;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class RecurringCategoryReport {
        private String categoryName;
        private long totalCount;
        private long pendingCount;
        private long resolvedCount;

        public RecurringCategoryReport(String categoryName, long totalCount, long pendingCount, long resolvedCount) {
            this.categoryName = categoryName;
            this.totalCount = totalCount;
            this.pendingCount = pendingCount;
            this.resolvedCount = resolvedCount;
        }

        public String getCategoryName() { return categoryName; }
        public long getTotalCount() { return totalCount; }
        public long getPendingCount() { return pendingCount; }
        public long getResolvedCount() { return resolvedCount; }
    }

    public static class AnalyticsDto {
        private long totalTickets;
        private long totalComplaints;
        private long totalSuggestions;
        private long submittedCount;
        private long assignedCount;
        private long inProgressCount;
        private long resolvedCount;
        private long rejectedCount;
        private double resolutionRate;
        private double averageRating;
        private long totalFeedbacks;
        private Map<String, Long> byDepartment;
        private Map<String, Long> byPriority;
        private List<RecurringCategoryReport> recurringProblems;

        public long getTotalTickets() { return totalTickets; }
        public void setTotalTickets(long totalTickets) { this.totalTickets = totalTickets; }
        public long getTotalComplaints() { return totalComplaints; }
        public void setTotalComplaints(long totalComplaints) { this.totalComplaints = totalComplaints; }
        public long getTotalSuggestions() { return totalSuggestions; }
        public void setTotalSuggestions(long totalSuggestions) { this.totalSuggestions = totalSuggestions; }
        public long getSubmittedCount() { return submittedCount; }
        public void setSubmittedCount(long submittedCount) { this.submittedCount = submittedCount; }
        public long getAssignedCount() { return assignedCount; }
        public void setAssignedCount(long assignedCount) { this.assignedCount = assignedCount; }
        public long getInProgressCount() { return inProgressCount; }
        public void setInProgressCount(long inProgressCount) { this.inProgressCount = inProgressCount; }
        public long getResolvedCount() { return resolvedCount; }
        public void setResolvedCount(long resolvedCount) { this.resolvedCount = resolvedCount; }
        public long getRejectedCount() { return rejectedCount; }
        public void setRejectedCount(long rejectedCount) { this.rejectedCount = rejectedCount; }
        public double getResolutionRate() { return resolutionRate; }
        public void setResolutionRate(double resolutionRate) { this.resolutionRate = resolutionRate; }
        public double getAverageRating() { return averageRating; }
        public void setAverageRating(double averageRating) { this.averageRating = averageRating; }
        public long getTotalFeedbacks() { return totalFeedbacks; }
        public void setTotalFeedbacks(long totalFeedbacks) { this.totalFeedbacks = totalFeedbacks; }
        public Map<String, Long> getByDepartment() { return byDepartment; }
        public void setByDepartment(Map<String, Long> byDepartment) { this.byDepartment = byDepartment; }
        public Map<String, Long> getByPriority() { return byPriority; }
        public void setByPriority(Map<String, Long> byPriority) { this.byPriority = byPriority; }
        public List<RecurringCategoryReport> getRecurringProblems() { return recurringProblems; }
        public void setRecurringProblems(List<RecurringCategoryReport> recurringProblems) { this.recurringProblems = recurringProblems; }
    }
}
