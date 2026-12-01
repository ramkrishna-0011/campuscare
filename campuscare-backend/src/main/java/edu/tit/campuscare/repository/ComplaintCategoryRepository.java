package edu.tit.campuscare.repository;

import edu.tit.campuscare.model.ComplaintCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ComplaintCategoryRepository extends JpaRepository<ComplaintCategory, Long> {
    Optional<ComplaintCategory> findBySlugIgnoreCase(String slug);
    List<ComplaintCategory> findByActiveTrueOrderByNameAsc();
    boolean existsBySlugIgnoreCase(String slug);
}
