package edu.tit.campuscare.service;

import edu.tit.campuscare.dto.AdminDtos.*;
import edu.tit.campuscare.dto.AuthDtos.UserSummary;
import edu.tit.campuscare.model.*;
import edu.tit.campuscare.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintAssignmentRepository assignmentRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final FeedbackRepository feedbackRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            ComplaintCategoryRepository categoryRepository,
            ComplaintRepository complaintRepository,
            ComplaintAssignmentRepository assignmentRepository,
            ComplaintStatusHistoryRepository historyRepository,
            FeedbackRepository feedbackRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.categoryRepository = categoryRepository;
        this.complaintRepository = complaintRepository;
        this.assignmentRepository = assignmentRepository;
        this.historyRepository = historyRepository;
        this.feedbackRepository = feedbackRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserSummary> listUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(UserSummary::from)
                .toList();
    }

    public List<UserSummary> listFacultyAndStaff() {
        List<UserSummary> staff = new ArrayList<>();
        userRepository.findByRoleOrderByFullNameAsc(Role.FACULTY).stream()
                .filter(User::isActive)
                .map(UserSummary::from)
                .forEach(staff::add);
        userRepository.findByRoleOrderByFullNameAsc(Role.ADMIN).stream()
                .filter(User::isActive)
                .map(UserSummary::from)
                .forEach(staff::add);
        return staff;
    }

    @Transactional
    public UserSummary createUser(CreateUserRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.getEmail().trim())) {
            throw new IllegalArgumentException("An account with this email already exists");
        }
        if (req.getRole() == Role.STUDENT) {
            String enroll = req.getRollOrEmployeeId() != null ? req.getRollOrEmployeeId().trim() : "";
            if (!enroll.matches("^[0-9]{4}[A-Za-z]{2}[0-9]{6}$")) {
                throw new IllegalArgumentException("Invalid Student Enrollment Number. Expected 12-character format (e.g., 0111CA251026)");
            }
        }
        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(req.getEmail().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setRole(req.getRole());
        user.setRollOrEmployeeId(req.getRollOrEmployeeId() != null ? req.getRollOrEmployeeId().trim().toUpperCase() : null);
        user.setDesignation(req.getDesignation());
        user.setPhone(req.getPhone() != null ? req.getPhone().trim() : null);
        if (req.getDepartmentId() != null) {
            departmentRepository.findById(req.getDepartmentId()).ifPresent(user::setDepartment);
        }
        user.setActive(true);
        return UserSummary.from(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long userId, User currentAdmin) {
        if (userId.equals(currentAdmin.getId())) {
            throw new IllegalArgumentException("You cannot delete your own active Admin account.");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // 1. Delete assignments where this faculty/user was assigned
        List<ComplaintAssignment> assignedToList = assignmentRepository.findByAssignedToId(userId);
        if (!assignedToList.isEmpty()) {
            assignmentRepository.deleteAll(assignedToList);
        }

        // 2. Reassign assignedBy & status history references to currentAdmin to preserve audit trail
        List<ComplaintAssignment> assignedByList = assignmentRepository.findByAssignedById(userId);
        for (ComplaintAssignment a : assignedByList) {
            a.setAssignedBy(currentAdmin);
        }
        if (!assignedByList.isEmpty()) {
            assignmentRepository.saveAll(assignedByList);
        }

        List<ComplaintStatusHistory> historyList = historyRepository.findByChangedById(userId);
        for (ComplaintStatusHistory h : historyList) {
            h.setChangedBy(currentAdmin);
        }
        if (!historyList.isEmpty()) {
            historyRepository.saveAll(historyList);
        }

        // 3. Remove feedback & complaints submitted by this user
        feedbackRepository.deleteByStudentId(userId);
        List<Complaint> userComplaints = complaintRepository.findBySubmittedByIdOrderByCreatedAtDesc(userId);
        for (Complaint c : userComplaints) {
            deleteComplaint(c.getId());
        }

        userRepository.delete(target);
    }

    @Transactional
    public void deleteComplaint(Long complaintId) {
        Complaint c = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
        feedbackRepository.deleteByComplaintId(complaintId);
        assignmentRepository.deleteByComplaintId(complaintId);
        historyRepository.deleteByComplaintId(complaintId);
        complaintRepository.delete(c);
    }

    @Transactional
    public UserSummary toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setActive(!user.isActive());
        return UserSummary.from(userRepository.save(user));
    }

    @Transactional
    public UserSummary updateUserRoleOrDept(Long userId, Role role, Long departmentId, String designation) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (role != null) user.setRole(role);
        if (designation != null) user.setDesignation(designation);
        if (departmentId != null) {
            departmentRepository.findById(departmentId).ifPresent(user::setDepartment);
        }
        return UserSummary.from(userRepository.save(user));
    }

    @Transactional
    public ComplaintCategory toggleCategoryActive(Long id) {
        ComplaintCategory cat = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        cat.setActive(!cat.isActive());
        return categoryRepository.save(cat);
    }

    public List<ComplaintCategory> listAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional
    public ComplaintCategory createCategory(CategoryRequest req) {
        String slug = (req.getSlug() != null && !req.getSlug().isBlank())
                ? req.getSlug().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-")
                : req.getName().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-");

        if (categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new IllegalArgumentException("Category with slug '" + slug + "' already exists");
        }
        ComplaintCategory cat = new ComplaintCategory();
        cat.setName(req.getName().trim());
        cat.setSlug(slug);
        cat.setDescription(req.getDescription());
        cat.setDefaultSlaHours(req.getDefaultSlaHours() > 0 ? req.getDefaultSlaHours() : 48);
        cat.setActive(req.getActive() != null ? req.getActive() : true);
        if (req.getDefaultDepartmentId() != null) {
            departmentRepository.findById(req.getDefaultDepartmentId()).ifPresent(cat::setDefaultDepartment);
        }
        return categoryRepository.save(cat);
    }

    @Transactional
    public ComplaintCategory updateCategory(Long id, CategoryRequest req) {
        ComplaintCategory cat = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        cat.setName(req.getName().trim());
        if (req.getDescription() != null) cat.setDescription(req.getDescription());
        if (req.getDefaultSlaHours() > 0) cat.setDefaultSlaHours(req.getDefaultSlaHours());
        if (req.getActive() != null) cat.setActive(req.getActive());
        if (req.getDefaultDepartmentId() != null) {
            departmentRepository.findById(req.getDefaultDepartmentId()).ifPresent(cat::setDefaultDepartment);
        }
        return categoryRepository.save(cat);
    }

    public List<Department> listDepartments() {
        return departmentRepository.findAll();
    }

    @Transactional
    public Department createDepartment(DepartmentRequest req) {
        if (departmentRepository.existsByCodeIgnoreCase(req.getCode().trim())) {
            throw new IllegalArgumentException("Department code already exists");
        }
        Department dept = new Department(
                req.getName().trim(),
                req.getCode().trim().toUpperCase(),
                req.getDescription()
        );
        return departmentRepository.save(dept);
    }

    public AnalyticsDto getAnalytics() {
        List<Complaint> all = complaintRepository.findAll();
        List<Feedback> feedbacks = feedbackRepository.findAll();

        AnalyticsDto dto = new AnalyticsDto();
        dto.setTotalTickets(all.size());
        dto.setTotalComplaints(all.stream().filter(c -> c.getMode() == ComplaintMode.COMPLAINT).count());
        dto.setTotalSuggestions(all.stream().filter(c -> c.getMode() == ComplaintMode.SUGGESTION).count());
        dto.setSubmittedCount(all.stream().filter(c -> c.getStatus() == ComplaintStatus.SUBMITTED).count());
        dto.setAssignedCount(all.stream().filter(c -> c.getStatus() == ComplaintStatus.ASSIGNED).count());
        dto.setInProgressCount(all.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count());
        dto.setResolvedCount(all.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count());
        dto.setRejectedCount(all.stream().filter(c -> c.getStatus() == ComplaintStatus.REJECTED).count());

        double rate = all.isEmpty() ? 0.0 : (dto.getResolvedCount() * 100.0) / all.size();
        dto.setResolutionRate(Math.round(rate * 10.0) / 10.0);

        dto.setTotalFeedbacks(feedbacks.size());
        double avgRating = feedbacks.isEmpty() ? 0.0 :
                feedbacks.stream().mapToInt(Feedback::getRating).average().orElse(0.0);
        dto.setAverageRating(Math.round(avgRating * 10.0) / 10.0);

        Map<String, Long> byDept = all.stream()
                .collect(Collectors.groupingBy(
                        c -> c.getDepartment() != null ? c.getDepartment().getName() : "General Campus",
                        Collectors.counting()
                ));
        dto.setByDepartment(byDept);

        Map<String, Long> byPriority = all.stream()
                .collect(Collectors.groupingBy(c -> c.getPriority().name(), Collectors.counting()));
        dto.setByPriority(byPriority);

        Map<String, List<Complaint>> byCategory = all.stream()
                .collect(Collectors.groupingBy(c -> c.getCategory().getName()));

        List<RecurringCategoryReport> recurring = byCategory.entrySet().stream()
                .map(entry -> {
                    List<Complaint> list = entry.getValue();
                    long pending = list.stream()
                            .filter(c -> c.getStatus() != ComplaintStatus.RESOLVED && c.getStatus() != ComplaintStatus.REJECTED)
                            .count();
                    long resolved = list.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
                    return new RecurringCategoryReport(entry.getKey(), list.size(), pending, resolved);
                })
                .sorted(Comparator.comparingLong(RecurringCategoryReport::getTotalCount).reversed())
                .toList();
        dto.setRecurringProblems(recurring);

        return dto;
    }
}
