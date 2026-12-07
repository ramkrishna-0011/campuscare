package edu.tit.campuscare.repository;

import edu.tit.campuscare.model.ComplaintAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ComplaintAssignmentRepository extends JpaRepository<ComplaintAssignment, Long> {
    List<ComplaintAssignment> findByComplaintIdOrderByAssignedAtDesc(Long complaintId);
    Optional<ComplaintAssignment> findFirstByComplaintIdAndActiveTrueOrderByAssignedAtDesc(Long complaintId);
    List<ComplaintAssignment> findByAssignedToIdAndActiveTrueOrderByAssignedAtDesc(Long assignedToUserId);
    List<ComplaintAssignment> findByAssignedToId(Long assignedToUserId);
    List<ComplaintAssignment> findByAssignedById(Long assignedByUserId);
    void deleteByComplaintId(Long complaintId);
}
