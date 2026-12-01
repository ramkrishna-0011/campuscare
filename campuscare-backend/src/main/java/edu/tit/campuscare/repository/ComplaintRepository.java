package edu.tit.campuscare.repository;

import edu.tit.campuscare.model.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    Optional<Complaint> findByTrackingCodeIgnoreCase(String trackingCode);
    List<Complaint> findAllByOrderByCreatedAtDesc();
    List<Complaint> findBySubmittedByIdOrderByCreatedAtDesc(Long userId);
    List<Complaint> findByDepartmentIdOrderByCreatedAtDesc(Long departmentId);
}
