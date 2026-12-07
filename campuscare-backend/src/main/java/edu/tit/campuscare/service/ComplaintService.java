package edu.tit.campuscare.service;

import edu.tit.campuscare.dto.ComplaintDtos.*;
import edu.tit.campuscare.model.*;
import edu.tit.campuscare.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.Year;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final ComplaintAssignmentRepository assignmentRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final FeedbackRepository feedbackRepository;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            ComplaintCategoryRepository categoryRepository,
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            ComplaintAssignmentRepository assignmentRepository,
            ComplaintStatusHistoryRepository historyRepository,
            FeedbackRepository feedbackRepository
    ) {
        this.complaintRepository = complaintRepository;
        this.categoryRepository = categoryRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.assignmentRepository = assignmentRepository;
        this.historyRepository = historyRepository;
        this.feedbackRepository = feedbackRepository;
    }

    public User requireUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }

    @Transactional
    public ComplaintResponseDto createComplaint(CreateComplaintRequest req, User submitter) {
        ComplaintCategory category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid complaint category"));

        Department department = null;
        if (req.getDepartmentId() != null) {
            department = departmentRepository.findById(req.getDepartmentId()).orElse(null);
        }
        if (department == null) {
            department = category.getDefaultDepartment();
        }
        if (department == null) {
            department = submitter.getDepartment();
        }

        Complaint complaint = new Complaint();
        complaint.setTrackingCode(generateUniqueTrackingCode());
        complaint.setMode(req.getMode() != null ? req.getMode() : ComplaintMode.COMPLAINT);
        complaint.setTitle(req.getTitle().trim());
        complaint.setDescription(req.getDescription().trim());
        complaint.setPriority(req.getPriority() != null ? req.getPriority() : Priority.MEDIUM);
        complaint.setStatus(ComplaintStatus.SUBMITTED);
        complaint.setLocation(req.getLocation() != null && !req.getLocation().isBlank() ? req.getLocation().trim() : "T.I.T. Bhopal Campus");
        complaint.setAnonymous(req.isAnonymous());
        complaint.setPhotoDataUrl(req.getPhotoDataUrl());
        complaint.setSubmittedBy(submitter);
        complaint.setCategory(category);
        complaint.setDepartment(department);
        complaint.setSlaDueAt(Instant.now().plusSeconds(category.getDefaultSlaHours() * 3600L));

        Complaint saved = complaintRepository.save(complaint);

        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaint(saved);
        history.setPreviousStatus(null);
        history.setNewStatus(ComplaintStatus.SUBMITTED);
        history.setRemarks(saved.getMode() == ComplaintMode.SUGGESTION
                ? "Suggestion submitted to CampusCare board."
                : "Complaint registered in CampusCare.");
        history.setChangedBy(submitter);
        historyRepository.save(history);

        return toDto(saved, submitter);
    }

    public List<ComplaintResponseDto> getCampusFeed(
            ComplaintMode mode,
            Long categoryId,
            ComplaintStatus status,
            Priority priority,
            String search,
            User viewer
    ) {
        return filterComplaints(complaintRepository.findAllByOrderByCreatedAtDesc(), mode, categoryId, status, priority, search)
                .stream()
                .filter(c -> canViewerSee(c, viewer))
                .map(c -> toDto(c, viewer))
                .toList();
    }

    public List<ComplaintResponseDto> getMyComplaints(User submitter, ComplaintMode mode) {
        return complaintRepository.findBySubmittedByIdOrderByCreatedAtDesc(submitter.getId())
                .stream()
                .filter(c -> mode == null || c.getMode() == mode)
                .map(c -> toDto(c, submitter))
                .toList();
    }

    public ComplaintResponseDto trackByCode(String trackingCode, User viewer) {
        Complaint complaint = complaintRepository.findByTrackingCodeIgnoreCase(trackingCode.trim())
                .orElseThrow(() -> new IllegalArgumentException("No complaint or suggestion found with ID: " + trackingCode));
        assertViewerCanAccess(complaint, viewer);
        return toDto(complaint, viewer);
    }

    public ComplaintResponseDto getById(Long id, User viewer) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
        assertViewerCanAccess(complaint, viewer);
        return toDto(complaint, viewer);
    }

    @Transactional
    public ComplaintResponseDto toggleUpvote(Long complaintId, User user) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
        assertViewerCanAccess(complaint, user);

        if (complaint.getUpvotedByUserIds().contains(user.getId())) {
            complaint.getUpvotedByUserIds().remove(user.getId());
        } else {
            complaint.getUpvotedByUserIds().add(user.getId());
        }
        Complaint saved = complaintRepository.save(complaint);
        return toDto(saved, user);
    }

    private boolean canViewerSee(Complaint c, User viewer) {
        if (viewer == null || viewer.getRole() != Role.STUDENT) {
            return true;
        }
        return c.getMode() == ComplaintMode.SUGGESTION || c.getSubmittedBy().getId().equals(viewer.getId());
    }

    private void assertViewerCanAccess(Complaint c, User viewer) {
        if (!canViewerSee(c, viewer)) {
            throw new AccessDeniedException("Access denied: Aap sirf apni hi complaints dekh aur track kar sakte hain.");
        }
    }

    public List<ComplaintResponseDto> getAssignedToFaculty(User faculty) {
        List<Long> assignedIds = assignmentRepository.findByAssignedToIdAndActiveTrueOrderByAssignedAtDesc(faculty.getId())
                .stream()
                .map(a -> a.getComplaint().getId())
                .toList();

        return complaintRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> assignedIds.contains(c.getId())
                        || (faculty.getDepartment() != null && c.getDepartment() != null
                            && c.getDepartment().getId().equals(faculty.getDepartment().getId())))
                .map(c -> toDto(c, faculty))
                .toList();
    }

    @Transactional
    public ComplaintResponseDto assignComplaint(Long complaintId, AssignComplaintRequest req, User admin) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        User staff = userRepository.findById(req.getAssignedToUserId())
                .orElseThrow(() -> new IllegalArgumentException("Assigned faculty/staff account not found"));

        if (staff.getRole() != Role.FACULTY && staff.getRole() != Role.ADMIN) {
            throw new IllegalArgumentException("Complaints can only be assigned to Faculty or Admin users");
        }

        assignmentRepository.findFirstByComplaintIdAndActiveTrueOrderByAssignedAtDesc(complaintId)
                .ifPresent(prev -> {
                    prev.setActive(false);
                    assignmentRepository.save(prev);
                });

        ComplaintAssignment assignment = new ComplaintAssignment();
        assignment.setComplaint(complaint);
        assignment.setAssignedTo(staff);
        assignment.setAssignedBy(admin);
        assignment.setAssignmentNotes(req.getRemarks());
        assignment.setActive(true);
        assignmentRepository.save(assignment);

        if (req.getDepartmentId() != null) {
            departmentRepository.findById(req.getDepartmentId()).ifPresent(complaint::setDepartment);
        } else if (staff.getDepartment() != null) {
            complaint.setDepartment(staff.getDepartment());
        }

        ComplaintStatus previous = complaint.getStatus();
        if (previous == ComplaintStatus.SUBMITTED) {
            complaint.setStatus(ComplaintStatus.ASSIGNED);
        }
        Complaint saved = complaintRepository.save(complaint);

        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaint(saved);
        history.setPreviousStatus(previous);
        history.setNewStatus(saved.getStatus());
        history.setRemarks("Assigned to " + staff.getFullName() +
                (req.getRemarks() != null && !req.getRemarks().isBlank() ? " — " + req.getRemarks().trim() : ""));
        history.setChangedBy(admin);
        historyRepository.save(history);

        return toDto(saved, admin);
    }

    @Transactional
    public ComplaintResponseDto updateStatus(Long complaintId, StatusUpdateRequest req, User actor) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (actor.getRole() == Role.STUDENT) {
            throw new AccessDeniedException("Students cannot modify complaint status");
        }

        if (actor.getRole() == Role.FACULTY) {
            boolean isAssigned = assignmentRepository.findFirstByComplaintIdAndActiveTrueOrderByAssignedAtDesc(complaintId)
                    .map(a -> a.getAssignedTo().getId().equals(actor.getId()))
                    .orElse(false);
            boolean isSameDept = actor.getDepartment() != null && complaint.getDepartment() != null
                    && actor.getDepartment().getId().equals(complaint.getDepartment().getId());
            if (!isAssigned && !isSameDept) {
                throw new AccessDeniedException("You can only update complaints assigned to you or your department");
            }
        }

        ComplaintStatus previous = complaint.getStatus();
        complaint.setStatus(req.getStatus());
        if (req.getResolutionSummary() != null && !req.getResolutionSummary().isBlank()) {
            complaint.setResolutionSummary(req.getResolutionSummary().trim());
        }
        Complaint saved = complaintRepository.save(complaint);

        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaint(saved);
        history.setPreviousStatus(previous);
        history.setNewStatus(req.getStatus());
        history.setRemarks(req.getRemarks() != null && !req.getRemarks().isBlank()
                ? req.getRemarks().trim()
                : "Status updated to " + req.getStatus().name());
        history.setChangedBy(actor);
        historyRepository.save(history);

        return toDto(saved, actor);
    }

    @Transactional
    public ComplaintResponseDto submitFeedback(Long complaintId, FeedbackRequest req, User student) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (!complaint.getSubmittedBy().getId().equals(student.getId()) && student.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only the submitter can provide feedback for this complaint");
        }

        if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
            throw new IllegalArgumentException("Feedback can only be submitted after the complaint is RESOLVED");
        }

        Feedback feedback = feedbackRepository.findByComplaintId(complaintId).orElseGet(Feedback::new);
        feedback.setComplaint(complaint);
        feedback.setStudent(student);
        feedback.setRating(req.getRating());
        feedback.setComment(req.getComment() != null ? req.getComment().trim() : "");
        feedbackRepository.save(feedback);

        return toDto(complaint, student);
    }

    private List<Complaint> filterComplaints(
            List<Complaint> source,
            ComplaintMode mode,
            Long categoryId,
            ComplaintStatus status,
            Priority priority,
            String search
    ) {
        String q = search != null ? search.trim().toLowerCase() : "";
        return source.stream()
                .filter(c -> mode == null || c.getMode() == mode)
                .filter(c -> categoryId == null || c.getCategory().getId().equals(categoryId))
                .filter(c -> status == null || c.getStatus() == status)
                .filter(c -> priority == null || c.getPriority() == priority)
                .filter(c -> q.isEmpty()
                        || c.getTitle().toLowerCase().contains(q)
                        || c.getDescription().toLowerCase().contains(q)
                        || c.getTrackingCode().toLowerCase().contains(q)
                        || (c.getLocation() != null && c.getLocation().toLowerCase().contains(q)))
                .toList();
    }

    public ComplaintResponseDto toDto(Complaint c, User viewer) {
        ComplaintResponseDto dto = new ComplaintResponseDto();
        dto.setId(c.getId());
        dto.setTrackingCode(c.getTrackingCode());
        dto.setMode(c.getMode());
        dto.setTitle(c.getTitle());
        dto.setDescription(c.getDescription());
        dto.setPriority(c.getPriority());
        dto.setStatus(c.getStatus());
        dto.setLocation(c.getLocation());
        dto.setAnonymous(c.isAnonymous());
        dto.setPhotoDataUrl(c.getPhotoDataUrl());
        dto.setResolutionSummary(c.getResolutionSummary());

        if (c.getCategory() != null) {
            dto.setCategoryId(c.getCategory().getId());
            dto.setCategoryName(c.getCategory().getName());
            dto.setCategorySlug(c.getCategory().getSlug());
        }
        if (c.getDepartment() != null) {
            dto.setDepartmentId(c.getDepartment().getId());
            dto.setDepartmentName(c.getDepartment().getName());
        }

        User submitter = c.getSubmittedBy();
        boolean isOwner = viewer != null && submitter.getId().equals(viewer.getId());
        if (c.isAnonymous() && !isOwner) {
            dto.setSubmittedById(null);
            dto.setSubmittedByName(submitter.getRole() == Role.FACULTY ? "Anonymous Faculty" : "Anonymous Student");
            dto.setSubmittedByRollNo("Confidential");
        } else {
            dto.setSubmittedById(submitter.getId());
            dto.setSubmittedByName(submitter.getFullName());
            dto.setSubmittedByRollNo(submitter.getRollOrEmployeeId());
        }
        dto.setSubmittedByRole(submitter.getRole());

        Optional<ComplaintAssignment> activeAssignment = assignmentRepository
                .findFirstByComplaintIdAndActiveTrueOrderByAssignedAtDesc(c.getId());
        activeAssignment.ifPresent(a -> {
            dto.setAssignedToId(a.getAssignedTo().getId());
            dto.setAssignedToName(a.getAssignedTo().getFullName());
            dto.setAssignedToDesignation(a.getAssignedTo().getDesignation());
        });

        dto.setUpvoteCount(c.getUpvotedByUserIds().size());
        dto.setUpvotedByCurrentUser(viewer != null && c.getUpvotedByUserIds().contains(viewer.getId()));
        dto.setSlaDueAt(c.getSlaDueAt());
        dto.setCreatedAt(c.getCreatedAt());
        dto.setUpdatedAt(c.getUpdatedAt());

        List<StatusHistoryDto> history = historyRepository.findByComplaintIdOrderByChangedAtAsc(c.getId())
                .stream()
                .map(StatusHistoryDto::from)
                .toList();
        dto.setHistory(history);

        feedbackRepository.findByComplaintId(c.getId())
                .map(FeedbackDto::from)
                .ifPresent(dto::setFeedback);

        return dto;
    }

    private String generateUniqueTrackingCode() {
        int year = Year.now().getValue();
        for (int i = 0; i < 15; i++) {
            int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
            String code = "CC-" + year + "-" + rand;
            if (complaintRepository.findByTrackingCodeIgnoreCase(code).isEmpty()) {
                return code;
            }
        }
        return "CC-" + year + "-" + (System.currentTimeMillis() % 100000);
    }
}
