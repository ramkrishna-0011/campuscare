package edu.tit.campuscare.repository;

import edu.tit.campuscare.model.ComplaintStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintStatusHistoryRepository extends JpaRepository<ComplaintStatusHistory, Long> {
    List<ComplaintStatusHistory> findByComplaintIdOrderByChangedAtAsc(Long complaintId);
    List<ComplaintStatusHistory> findByChangedById(Long changedByUserId);
    void deleteByComplaintId(Long complaintId);
}
