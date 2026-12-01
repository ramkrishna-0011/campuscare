package edu.tit.campuscare.dto;

import edu.tit.campuscare.model.Role;
import edu.tit.campuscare.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AuthDtos {

    public static class LoginRequest {
        @NotBlank @Email
        private String email;
        @NotBlank
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class RegisterRequest {
        @NotBlank
        private String fullName;
        @NotBlank @Email
        private String email;
        @NotBlank
        private String password;
        private String rollOrEmployeeId;
        private Long departmentId;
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
}
