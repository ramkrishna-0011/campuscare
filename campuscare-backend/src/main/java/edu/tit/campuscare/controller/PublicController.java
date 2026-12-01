package edu.tit.campuscare.controller;

import edu.tit.campuscare.dto.ApiResponse;
import edu.tit.campuscare.repository.ComplaintCategoryRepository;
import edu.tit.campuscare.repository.DepartmentRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final DepartmentRepository departmentRepository;
    private final ComplaintCategoryRepository categoryRepository;

    public PublicController(DepartmentRepository departmentRepository, ComplaintCategoryRepository categoryRepository) {
        this.departmentRepository = departmentRepository;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping("/health")
    public ApiResponse<Map<String, Object>> health() {
        long deptCount = departmentRepository.count();
        long catCount = categoryRepository.count();
        return ApiResponse.ok("CampusCare Spring Boot API Online", Map.of(
                "service", "CampusCare Backend (Java 17 / Spring Boot / PostgreSQL)",
                "status", "UP",
                "database", "PostgreSQL Connected",
                "departmentsCount", deptCount,
                "categoriesCount", catCount,
                "timestamp", Instant.now().toString()
        ));
    }

    @GetMapping("/meta/public")
    public ApiResponse<Map<String, Object>> publicMetadata() {
        return ApiResponse.ok(Map.of(
                "departments", departmentRepository.findAll(),
                "categories", categoryRepository.findByActiveTrueOrderByNameAsc()
        ));
    }
}
