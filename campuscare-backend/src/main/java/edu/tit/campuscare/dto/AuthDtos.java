package edu.tit.campuscare.dto;

import edu.tit.campuscare.model.Role;
import edu.tit.campuscare.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Pattern(
                regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
                message = "Invalid email format (e.g., student@titbhopal.edu)"
        )
        private String email;
        @NotBlank(message = "Password is required")
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class RegisterRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        @Pattern(
                regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
                message = "Please enter a valid email address (e.g., name@titbhopal.edu)"
        )
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String password;

        @NotBlank(message = "RGPV / T.I.T. Enrollment Number is required")
        @Pattern(
                regexp = "^[0-9]{4}[A-Za-z]{2}[0-9]{6}$",
                message = "Invalid Enrollment Number. Expected 12-character RGPV/TIT format (e.g., 0111CA251026 or 0192CS251003)"
        )
        private String rollOrEmployeeId;

        private Long departmentId;

        @NotBlank(message = "Phone number is required")
        @Pattern(
                regexp = "^(?:\\+91[- ]?)?[6-9][0-9]{9}$",
                message = "Invalid Phone Number. Enter a valid 10-digit Indian mobile number (e.g., 9876543210 or +91-9876543210)"
        )
        private String phone;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getRollOrEmployeeId() { return rollOrEmployeeId; }
        public void setRollOrEmployeeId(String rollOrEmployeeId) { this.rollOrEmployeeId = rollOrEmployeeId; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
    }

    public static class UserSummary {
        private Long id;
        private String fullName;
        private String email;
        private Role role;
        private String rollOrEmployeeId;
        private String designation;
        private String phone;
        private Long departmentId;
        private String departmentName;
        private boolean active;

        public static UserSummary from(User user) {
            UserSummary dto = new UserSummary();
            dto.id = user.getId();
            dto.fullName = user.getFullName();
            dto.email = user.getEmail();
            dto.role = user.getRole();
            dto.rollOrEmployeeId = user.getRollOrEmployeeId();
            dto.designation = user.getDesignation();
            dto.phone = user.getPhone();
            dto.active = user.isActive();
            if (user.getDepartment() != null) {
                dto.departmentId = user.getDepartment().getId();
                dto.departmentName = user.getDepartment().getName();
            }
            return dto;
        }

        public Long getId() { return id; }
        public String getFullName() { return fullName; }
        public String getEmail() { return email; }
        public Role getRole() { return role; }
        public String getRollOrEmployeeId() { return rollOrEmployeeId; }
        public String getDesignation() { return designation; }
        public String getPhone() { return phone; }
        public Long getDepartmentId() { return departmentId; }
        public String getDepartmentName() { return departmentName; }
        public boolean isActive() { return active; }
    }

    public static class AuthResponse {
        private String token;
        private UserSummary user;

        public AuthResponse(String token, UserSummary user) {
            this.token = token;
            this.user = user;
        }

        public String getToken() { return token; }
        public UserSummary getUser() { return user; }
    }

    public static class ChangePasswordRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;
        @NotBlank(message = "New password is required")
        @Size(min = 6, message = "New password must be at least 6 characters")
        private String newPassword;

        public String getCurrentPassword() { return currentPassword; }
        public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }
}
