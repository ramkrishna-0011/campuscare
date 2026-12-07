package edu.tit.campuscare.config;

import edu.tit.campuscare.model.*;
import edu.tit.campuscare.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintAssignmentRepository assignmentRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final FeedbackRepository feedbackRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            DepartmentRepository departmentRepository,
            ComplaintCategoryRepository categoryRepository,
            UserRepository userRepository,
            ComplaintRepository complaintRepository,
            ComplaintAssignmentRepository assignmentRepository,
            ComplaintStatusHistoryRepository historyRepository,
            FeedbackRepository feedbackRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.departmentRepository = departmentRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.assignmentRepository = assignmentRepository;
        this.historyRepository = historyRepository;
        this.feedbackRepository = feedbackRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Ensure all Technocrats Institute of Technology (T.I.T. Bhopal) Departments exist
        Department mca = ensureDepartment("Department of Computer Applications (MCA)", "MCA", "Academic MCA Block & Labs");
        ensureDepartment("Computer Science & Engineering (CSE)", "CSE", "CSE Classrooms, Labs & Networking");
        ensureDepartment("CSE - Artificial Intelligence & Machine Learning", "CSE-AIML", "AI & ML Specialization");
        ensureDepartment("CSE - Data Science", "CSE-DS", "Data Science & Analytics");
        ensureDepartment("CSE - Cyber Security", "CSE-CS", "Cyber Security & Forensics");
        ensureDepartment("Information Technology (IT)", "IT", "IT Department & Software Labs");
        ensureDepartment("Electronics & Communication Engineering (ECE)", "ECE", "ECE Block & Communication Labs");
        ensureDepartment("Electrical & Electronics Engineering (EX)", "EX", "Electrical Machines & Power Labs");
        ensureDepartment("Mechanical Engineering (ME)", "ME", "Mechanical Workshops & CAD Labs");
        ensureDepartment("Civil Engineering (CE)", "CE", "Civil Engineering & Structural Labs");
        ensureDepartment("Master of Business Administration (MBA)", "MBA", "Management Studies & Seminar Hall");
        ensureDepartment("TIT College of Pharmacy (B.Pharm / M.Pharm)", "PHARM", "Pharmacy Labs & Dispensary");
        ensureDepartment("Applied Sciences & Humanities (First Year)", "ASH", "First Year Physics, Chemistry & Maths");
        ensureDepartment("Central Library", "LIB", "Reading Hall, Digital Library & Book Bank");
        ensureDepartment("Hostel & Mess Administration", "HOSTEL", "Boys & Girls Hostels, Mess & Water Coolers");
        ensureDepartment("Training & Placement Cell (T&P)", "TNP", "Campus Placement Drives & Auditorium");
        Department estate = ensureDepartment("Estate & Electrical Maintenance", "ESTATE", "Electricity, Lighting, Plumbing & Civil");
        Department itCell = ensureDepartment("Campus IT & Wi-Fi Cell", "ITCELL", "Campus Internet, Wi-Fi & Smart Boards");
        Department sanitation = ensureDepartment("Housekeeping & Sanitation", "SAN", "Washrooms, Cleanliness & Drinking Water");
        Department security = ensureDepartment("Anti-Ragging & Campus Security", "SEC", "Student Safety, Gate & Discipline Cell");
        ensureDepartment("Bus & Campus Transport", "TRANS", "College Bus Routes & Parking");

        if (categoryRepository.count() > 0) {
            return;
        }

        // 2. Seed Complaint Categories matching Synopsis Scope
        ComplaintCategory classroomCat = createCat("Classroom & Furniture", "classroom-furniture", "Desks, benches, boards, fans and projectors", 48, mca);
        ComplaintCategory elecCat = createCat("Electricity & Lighting", "electricity-lighting", "Power outages, AC/fans, tube lights and wiring", 24, estate);
        ComplaintCategory wifiCat = createCat("Wi-Fi & Internet", "wifi-internet", "Campus Wi-Fi speed, dead zones and LAN ports", 24, itCell);
        ComplaintCategory waterCat = createCat("Drinking Water & Plumbing", "drinking-water", "Water coolers, RO purifiers and taps", 12, sanitation);
        ComplaintCategory cleanCat = createCat("Cleanliness & Sanitation", "cleanliness-sanitation", "Corridors, washrooms and waste bins", 24, sanitation);
        ComplaintCategory labCat = createCat("Computer Labs & Equipment", "computer-labs", "Lab PCs, software tools, routers and UPS", 36, mca);
        ComplaintCategory infraCat = createCat("Infrastructure & Maintenance", "infrastructure", "Stairs, doors, parking and campus roads", 72, estate);
        ComplaintCategory safetyCat = createCat("Student Safety & Anti-Ragging", "student-safety", "Urgent ragging reports, lighting and security", 4, security);

        // 3. Seed Users with BCrypt hashed passwords
        User student1 = createUser("Ramkrishna", "ramkrishna@titbhopal.edu", "student123", Role.STUDENT, "0111CA251026", "MCA Student (Sem III)", "+91-9876543210", mca);
        User student2 = createUser("Amrita Pal", "amrita@titbhopal.edu", "student123", Role.STUDENT, "0192CA251003", "MCA Student (Sem III)", "+91-9876543211", mca);
        User student3 = createUser("Situ Kumari", "situ@titbhopal.edu", "student123", Role.STUDENT, "0192CA251038", "MCA Student (Sem III)", "+91-9876543212", mca);

        User faculty1 = createUser("Prof. Rohit Khare", "rohit.khare@titbhopal.edu", "faculty123", Role.FACULTY, "FAC-MCA-01", "HOD - Department of Computer Applications", "+91-9826000011", mca);
        User faculty2 = createUser("Eng. Vivek Tiwari", "estate@titbhopal.edu", "faculty123", Role.FACULTY, "FAC-EST-04", "Estate & Electrical Engineer", "+91-9826000022", estate);
        User faculty3 = createUser("Mr. Ankur Verma", "itcell@titbhopal.edu", "faculty123", Role.FACULTY, "FAC-IT-02", "Network & Lab Administrator", "+91-9826000033", itCell);

        User admin = createUser("Dr. Admin Coordinator", "admin@titbhopal.edu", "admin123", Role.ADMIN, "ADM-TIT-001", "Chief CampusCare Administrator", "+91-9826000001", mca);

        // 4. Seed Sample Complaints & Suggestions
        Complaint c1 = createComplaint(
                "CC-2026-1001",
                ComplaintMode.COMPLAINT,
                "MCA Lab 2 Projectors & 4 Systems Not Booting",
                "During Java & Spring Boot practicals, four terminals in MCA Lab 2 show BIOS boot failure and the overhead projector flickers continuously.",
                Priority.HIGH,
                ComplaintStatus.IN_PROGRESS,
                "MCA Block - Computer Lab 2",
                false,
                student1,
                labCat,
                mca,
                List.of(student2.getId(), student3.getId()),
                null
        );
        assignAndLog(c1, faculty1, admin, "Assigned to HOD-MCA for Lab Technician inspection", ComplaintStatus.ASSIGNED, admin, 20);
        logStatus(c1, ComplaintStatus.ASSIGNED, ComplaintStatus.IN_PROGRESS, "Lab technician replacing SMPS units and projector HDMI cable.", faculty1, 6);

        Complaint c2 = createComplaint(
                "CC-2026-1002",
                ComplaintMode.COMPLAINT,
                "2nd Floor Water Cooler Chiller Not Cooling",
                "The RO drinking water dispenser near Room 204 in MCA Block is dispensing warm water and has a slow drip from the left tap.",
                Priority.URGENT,
                ComplaintStatus.SUBMITTED,
                "MCA Block - 2nd Floor Corridor",
                false,
                student2,
                waterCat,
                sanitation,
                List.of(student1.getId()),
                null
        );

        Complaint c3 = createComplaint(
                "CC-2026-1003",
                ComplaintMode.COMPLAINT,
                "Wi-Fi Dead Zone Near Central Library Reading Hall",
                "Campus Wi-Fi signal drops repeatedly at the east wing tables of the reading hall, making online assignment submission difficult.",
                Priority.MEDIUM,
                ComplaintStatus.ASSIGNED,
                "Central Library - East Wing",
                false,
                student3,
                wifiCat,
                itCell,
                List.of(student1.getId(), student2.getId()),
                null
        );
        assignAndLog(c3, faculty3, admin, "Please inspect Access Point AP-LIB-03 signal strength.", ComplaintStatus.ASSIGNED, admin, 12);

        Complaint c4 = createComplaint(
                "CC-2026-1004",
                ComplaintMode.COMPLAINT,
                "Classroom Tube Lights Flickering in Room 108",
                "Two LED tube lights above the front whiteboard in Room 108 keep blinking during morning lectures.",
                Priority.MEDIUM,
                ComplaintStatus.RESOLVED,
                "Academic Block - Room 108",
                false,
                student1,
                elecCat,
                estate,
                List.of(student2.getId()),
                "Replaced both 20W LED batten fixtures and checked the wall switch board."
        );
        assignAndLog(c4, faculty2, admin, "Assigned to Estate Electrical team.", ComplaintStatus.ASSIGNED, admin, 48);
        logStatus(c4, ComplaintStatus.ASSIGNED, ComplaintStatus.RESOLVED, "Replaced faulty fixtures. Room lighting tested OK.", faculty2, 24);

        Feedback fb = new Feedback();
        fb.setComplaint(c4);
        fb.setStudent(student1);
        fb.setRating(5);
        fb.setComment("Quick resolution within 24 hours. Lights are bright now!");
        feedbackRepository.save(fb);

        Complaint s1 = createComplaint(
                "CC-2026-2001",
                ComplaintMode.SUGGESTION,
                "Install QR Code Complaint Posters in Every Classroom & Hostel Floor",
                "Putting scannable QR posters linking directly to CampusCare in corridors will make reporting broken fans or cleanliness issues effortless for everyone.",
                Priority.MEDIUM,
                ComplaintStatus.IN_PROGRESS,
                "Entire T.I.T. Campus",
                false,
                student2,
                infraCat,
                mca,
                List.of(student1.getId(), student3.getId(), faculty1.getId()),
                null
        );
        logStatus(s1, ComplaintStatus.SUBMITTED, ComplaintStatus.IN_PROGRESS, "Great campus improvement idea! Approved for pilot in MCA Department.", admin, 10);

        createComplaint(
                "CC-2026-2002",
                ComplaintMode.SUGGESTION,
                "Extend Computer Lab Practice Hours Until 6:30 PM During Project Weeks",
                "MCA and B.Tech final semester students working on Spring Boot and Next.js capstone projects would benefit from extra lab access.",
                Priority.LOW,
                ComplaintStatus.SUBMITTED,
                "MCA & CSE Computer Labs",
                false,
                student3,
                labCat,
                mca,
                List.of(student1.getId(), student2.getId()),
                null
        );
    }

    private Department ensureDepartment(String name, String code, String description) {
        return departmentRepository.findByCodeIgnoreCase(code)
                .orElseGet(() -> departmentRepository.save(new Department(name, code, description)));
    }

    private ComplaintCategory createCat(String name, String slug, String desc, int sla, Department dept) {
        ComplaintCategory cat = new ComplaintCategory();
        cat.setName(name);
        cat.setSlug(slug);
        cat.setDescription(desc);
        cat.setDefaultSlaHours(sla);
        cat.setDefaultDepartment(dept);
        cat.setActive(true);
        return categoryRepository.save(cat);
    }

    private User createUser(String fullName, String email, String rawPass, Role role, String code, String designation, String phone, Department dept) {
        User u = new User();
        u.setFullName(fullName);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setRole(role);
        u.setRollOrEmployeeId(code);
        u.setDesignation(designation);
        u.setPhone(phone);
        u.setDepartment(dept);
        u.setActive(true);
        return userRepository.save(u);
    }

    private Complaint createComplaint(
            String trackingCode,
            ComplaintMode mode,
            String title,
            String desc,
            Priority priority,
            ComplaintStatus status,
            String location,
            boolean anon,
            User submitter,
            ComplaintCategory cat,
            Department dept,
            List<Long> upvotes,
            String resolution
    ) {
        Complaint c = new Complaint();
        c.setTrackingCode(trackingCode);
        c.setMode(mode);
        c.setTitle(title);
        c.setDescription(desc);
        c.setPriority(priority);
        c.setStatus(status);
        c.setLocation(location);
        c.setAnonymous(anon);
        c.setSubmittedBy(submitter);
        c.setCategory(cat);
        c.setDepartment(dept);
        c.setResolutionSummary(resolution);
        c.getUpvotedByUserIds().addAll(upvotes);
        c.setCreatedAt(Instant.now().minus(52, ChronoUnit.HOURS));
        c.setUpdatedAt(Instant.now().minus(6, ChronoUnit.HOURS));
        Complaint saved = complaintRepository.save(c);

        ComplaintStatusHistory h = new ComplaintStatusHistory();
        h.setComplaint(saved);
        h.setPreviousStatus(null);
        h.setNewStatus(ComplaintStatus.SUBMITTED);
        h.setRemarks(mode == ComplaintMode.SUGGESTION ? "Suggestion posted on CampusCare." : "Complaint submitted by student.");
        h.setChangedBy(submitter);
        h.setChangedAt(saved.getCreatedAt());
        historyRepository.save(h);

        return saved;
    }

    private void assignAndLog(Complaint c, User staff, User admin, String notes, ComplaintStatus newStatus, User actor, int hoursAgo) {
        ComplaintAssignment a = new ComplaintAssignment();
        a.setComplaint(c);
        a.setAssignedTo(staff);
        a.setAssignedBy(admin);
        a.setAssignmentNotes(notes);
        a.setActive(true);
        a.setAssignedAt(Instant.now().minus(hoursAgo, ChronoUnit.HOURS));
        assignmentRepository.save(a);

        logStatus(c, ComplaintStatus.SUBMITTED, newStatus, "Assigned to " + staff.getFullName() + " — " + notes, actor, hoursAgo);
    }

    private void logStatus(Complaint c, ComplaintStatus prev, ComplaintStatus next, String remarks, User actor, int hoursAgo) {
        ComplaintStatusHistory h = new ComplaintStatusHistory();
        h.setComplaint(c);
        h.setPreviousStatus(prev);
        h.setNewStatus(next);
        h.setRemarks(remarks);
        h.setChangedBy(actor);
        h.setChangedAt(Instant.now().minus(hoursAgo, ChronoUnit.HOURS));
        historyRepository.save(h);
    }
}
