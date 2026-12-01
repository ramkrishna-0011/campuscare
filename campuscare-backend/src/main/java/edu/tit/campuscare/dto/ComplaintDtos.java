package edu.tit.campuscare.dto;

import edu.tit.campuscare.model.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;

public class ComplaintDtos {

    public static class CreateComplaintRequest {
        @NotNull
        private ComplaintMode mode = ComplaintMode.COMPLAINT;
        @NotBlank
        private String title;
        @NotBlank
        private String description;
        @NotNull
        private Long categoryId;
        private Long departmentId;
        private Priority priority = Priority.MEDIUM;
        private String location;
        private boolean anonymous = false;
        private String photoDataUrl;

        public ComplaintMode getMode() { return mode; }
        public void setMode(ComplaintMode mode) { this.mode = mode; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public Priority getPriority() { return priority; }
        public void setPriority(Priority priority) { this.priority = priority; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public boolean isAnonymous() { return anonymous; }
        public void setAnonymous(boolean anonymous) { this.anonymous = anonymous; }
        public String getPhotoDataUrl() { return photoDataUrl; }
        public void setPhotoDataUrl(String photoDataUrl) { this.photoDataUrl = photoDataUrl; }
    }

    public static class AssignComplaintRequest {
        @NotNull
        private Long assignedToUserId;
        private Long departmentId;
        private String remarks;

        public Long getAssignedToUserId() { return assignedToUserId; }
        public void setAssignedToUserId(Long assignedToUserId) { this.assignedToUserId = assignedToUserId; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
    }

    public static class StatusUpdateRequest {
        @NotNull
        private ComplaintStatus status;
        private String remarks;
        private String resolutionSummary;

        public ComplaintStatus getStatus() { return status; }
        public void setStatus(ComplaintStatus status) { this.status = status; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
        public String getResolutionSummary() { return resolutionSummary; }
        public void setResolutionSummary(String resolutionSummary) { this.resolutionSummary = resolutionSummary; }
    }

    public static class FeedbackRequest {
        @Min(1) @Max(5)
        private int rating;
        private String comment;

        public int getRating() { return rating; }
        public void setRating(int rating) { this.rating = rating; }
        public String getComment() { return comment; }
        public void setComment(String comment) { this.comment = comment; }
    }

    public static class StatusHistoryDto {
        private Long id;
        private ComplaintStatus previousStatus;
        private ComplaintStatus newStatus;
        private String remarks;
        private String changedByName;
        private Role changedByRole;
        private Instant changedAt;

        public static StatusHistoryDto from(ComplaintStatusHistory h) {
            StatusHistoryDto dto = new StatusHistoryDto();
            dto.id = h.getId();
            dto.previousStatus = h.getPreviousStatus();
            dto.newStatus = h.getNewStatus();
            dto.remarks = h.getRemarks();
            dto.changedByName = h.getChangedBy().getFullName();
            dto.changedByRole = h.getChangedBy().getRole();
            dto.changedAt = h.getChangedAt();
            return dto;
        }

        public Long getId() { return id; }
        public ComplaintStatus getPreviousStatus() { return previousStatus; }
        public ComplaintStatus getNewStatus() { return newStatus; }
        public String getRemarks() { return remarks; }
        public String getChangedByName() { return changedByName; }
        public Role getChangedByRole() { return changedByRole; }
        public Instant getChangedAt() { return changedAt; }
    }

    public static class FeedbackDto {
        private Long id;
        private int rating;
        private String comment;
        private Instant createdAt;

        public static FeedbackDto from(Feedback f) {
            FeedbackDto dto = new FeedbackDto();
            dto.id = f.getId();
            dto.rating = f.getRating();
            dto.comment = f.getComment();
            dto.createdAt = f.getCreatedAt();
            return dto;
        }

        public Long getId() { return id; }
        public int getRating() { return rating; }
        public String getComment() { return comment; }
        public Instant getCreatedAt() { return createdAt; }
    }

    public static class ComplaintResponseDto {
        private Long id;
        private String trackingCode;
        private ComplaintMode mode;
        private String title;
        private String description;
        private Priority priority;
        private ComplaintStatus status;
        private String location;
        private boolean anonymous;
        private String photoDataUrl;
        private String resolutionSummary;
        private Long categoryId;
        private String categoryName;
        private String categorySlug;
        private Long departmentId;
        private String departmentName;
        private Long submittedById;
        private String submittedByName;
        private String submittedByRollNo;
        private Role submittedByRole;
        private Long assignedToId;
        private String assignedToName;
        private String assignedToDesignation;
        private int upvoteCount;
        private boolean upvotedByCurrentUser;
        private Instant slaDueAt;
        private Instant createdAt;
        private Instant updatedAt;
        private List<StatusHistoryDto> history;
        private FeedbackDto feedback;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTrackingCode() { return trackingCode; }
        public void setTrackingCode(String trackingCode) { this.trackingCode = trackingCode; }
        public ComplaintMode getMode() { return mode; }
        public void setMode(ComplaintMode mode) { this.mode = mode; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Priority getPriority() { return priority; }
        public void setPriority(Priority priority) { this.priority = priority; }
        public ComplaintStatus getStatus() { return status; }
        public void setStatus(ComplaintStatus status) { this.status = status; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public boolean isAnonymous() { return anonymous; }
        public void setAnonymous(boolean anonymous) { this.anonymous = anonymous; }
        public String getPhotoDataUrl() { return photoDataUrl; }
        public void setPhotoDataUrl(String photoDataUrl) { this.photoDataUrl = photoDataUrl; }
        public String getResolutionSummary() { return resolutionSummary; }
        public void setResolutionSummary(String resolutionSummary) { this.resolutionSummary = resolutionSummary; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public String getCategorySlug() { return categorySlug; }
        public void setCategorySlug(String categorySlug) { this.categorySlug = categorySlug; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getDepartmentName() { return departmentName; }
        public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
        public Long getSubmittedById() { return submittedById; }
        public void setSubmittedById(Long submittedById) { this.submittedById = submittedById; }
        public String getSubmittedByName() { return submittedByName; }
        public void setSubmittedByName(String submittedByName) { this.submittedByName = submittedByName; }
        public String getSubmittedByRollNo() { return submittedByRollNo; }
        public void setSubmittedByRollNo(String submittedByRollNo) { this.submittedByRollNo = submittedByRollNo; }
        public Role getSubmittedByRole() { return submittedByRole; }
        public void setSubmittedByRole(Role submittedByRole) { this.submittedByRole = submittedByRole; }
        public Long getAssignedToId() { return assignedToId; }
        public void setAssignedToId(Long assignedToId) { this.assignedToId = assignedToId; }
        public String getAssignedToName() { return assignedToName; }
        public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }
        public String getAssignedToDesignation() { return assignedToDesignation; }
        public void setAssignedToDesignation(String assignedToDesignation) { this.assignedToDesignation = assignedToDesignation; }
        public int getUpvoteCount() { return upvoteCount; }
        public void setUpvoteCount(int upvoteCount) { this.upvoteCount = upvoteCount; }
        public boolean isUpvotedByCurrentUser() { return upvotedByCurrentUser; }
        public void setUpvotedByCurrentUser(boolean upvotedByCurrentUser) { this.upvotedByCurrentUser = upvotedByCurrentUser; }
        public Instant getSlaDueAt() { return slaDueAt; }
        public void setSlaDueAt(Instant slaDueAt) { this.slaDueAt = slaDueAt; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
        public List<StatusHistoryDto> getHistory() { return history; }
        public void setHistory(List<StatusHistoryDto> history) { this.history = history; }
        public FeedbackDto getFeedback() { return feedback; }
        public void setFeedback(FeedbackDto feedback) { this.feedback = feedback; }
    }
}
