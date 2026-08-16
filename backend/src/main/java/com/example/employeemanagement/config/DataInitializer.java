package com.example.employeemanagement.config;

import com.example.employeemanagement.entity.*;
import com.example.employeemanagement.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PayrollRepository payrollRepository;
    private final AnnouncementRepository announcementRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           EmployeeRepository employeeRepository,
                           AttendanceRepository attendanceRepository,
                           LeaveRequestRepository leaveRequestRepository,
                           PayrollRepository payrollRepository,
                           AnnouncementRepository announcementRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.payrollRepository = payrollRepository;
        this.announcementRepository = announcementRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Admin User
        User adminUser = null;
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@example.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ROLE_ADMIN);
            adminUser = userRepository.save(admin);
        } else {
            adminUser = userRepository.findByUsername("admin").orElse(null);
        }

        // 2. Seed Employee User
        User johnUser = null;
        if (!userRepository.existsByUsername("john_doe")) {
            User empUser = new User();
            empUser.setUsername("john_doe");
            empUser.setEmail("john.doe@example.com");
            empUser.setPassword(passwordEncoder.encode("employee123"));
            empUser.setRole(Role.ROLE_EMPLOYEE);
            johnUser = userRepository.save(empUser);
        } else {
            johnUser = userRepository.findByUsername("john_doe").orElse(null);
        }

        // 3. Seed Employee Directory
        if (employeeRepository.count() == 0) {
            Employee emp1 = new Employee(
                    null, "John Doe", "john.doe@example.com", "+1-555-0192",
                    "Engineering", "Senior Software Engineer",
                    LocalDate.of(2022, 3, 15), 95000.0, Status.ACTIVE, johnUser
            );

            Employee emp2 = new Employee(
                    null, "Sarah Jenkins", "sarah.jenkins@example.com", "+1-555-0143",
                    "Human Resources", "HR Manager",
                    LocalDate.of(2021, 6, 1), 82000.0, Status.ACTIVE, null
            );

            Employee emp3 = new Employee(
                    null, "Michael Chen", "michael.chen@example.com", "+1-555-0188",
                    "Engineering", "Tech Lead",
                    LocalDate.of(2020, 1, 10), 125000.0, Status.ACTIVE, null
            );

            Employee emp4 = new Employee(
                    null, "Emily Rodriguez", "emily.r@example.com", "+1-555-0177",
                    "Marketing", "Digital Marketer",
                    LocalDate.of(2023, 2, 20), 68000.0, Status.ACTIVE, null
            );

            Employee emp5 = new Employee(
                    null, "David Kim", "david.kim@example.com", "+1-555-0162",
                    "Finance", "Financial Analyst",
                    LocalDate.of(2022, 11, 5), 75000.0, Status.INACTIVE, null
            );

            employeeRepository.save(emp1);
            employeeRepository.save(emp2);
            employeeRepository.save(emp3);
            employeeRepository.save(emp4);
            employeeRepository.save(emp5);
        }

        // 4. Seed Attendance Records
        if (attendanceRepository.count() == 0) {
            employeeRepository.findByEmail("john.doe@example.com").ifPresent(emp -> {
                attendanceRepository.save(new Attendance(null, LocalDate.now().minusDays(2), LocalTime.of(9, 2), LocalTime.of(17, 30), AttendanceStatus.PRESENT, emp));
                attendanceRepository.save(new Attendance(null, LocalDate.now().minusDays(1), LocalTime.of(9, 45), LocalTime.of(18, 0), AttendanceStatus.LATE, emp));
                attendanceRepository.save(new Attendance(null, LocalDate.now(), LocalTime.of(8, 55), null, AttendanceStatus.PRESENT, emp));
            });

            employeeRepository.findByEmail("sarah.jenkins@example.com").ifPresent(emp -> {
                attendanceRepository.save(new Attendance(null, LocalDate.now(), LocalTime.of(9, 0), LocalTime.of(17, 15), AttendanceStatus.PRESENT, emp));
            });
        }

        // 5. Seed Leave Requests
        if (leaveRequestRepository.count() == 0) {
            employeeRepository.findByEmail("john.doe@example.com").ifPresent(emp -> {
                leaveRequestRepository.save(new LeaveRequest(
                        null, LeaveType.CASUAL, LocalDate.now().plusDays(5), LocalDate.now().plusDays(7),
                        "Family event in hometown", LeaveStatus.PENDING, null, emp
                ));
                leaveRequestRepository.save(new LeaveRequest(
                        null, LeaveType.SICK, LocalDate.now().minusDays(10), LocalDate.now().minusDays(9),
                        "Fever and rest prescribed", LeaveStatus.APPROVED, "Approved by HR", emp
                ));
            });

            employeeRepository.findByEmail("michael.chen@example.com").ifPresent(emp -> {
                leaveRequestRepository.save(new LeaveRequest(
                        null, LeaveType.ANNUAL, LocalDate.now().plusDays(15), LocalDate.now().plusDays(22),
                        "Annual vacation trip", LeaveStatus.PENDING, null, emp
                ));
            });
        }

        // 6. Seed Payroll Records
        if (payrollRepository.count() == 0) {
            employeeRepository.findByEmail("john.doe@example.com").ifPresent(emp -> {
                double basic = emp.getSalary() / 12.0;
                payrollRepository.save(new Payroll(
                        null, "July", 2026, basic, basic * 0.10, basic * 0.05, basic * 1.05,
                        PayrollStatus.PAID, LocalDate.now().minusDays(15), emp
                ));
            });
        }

        // 7. Seed Announcements
        if (announcementRepository.count() == 0) {
            announcementRepository.save(new Announcement(
                    null,
                    "🎉 Q3 All-Hands Town Hall Meeting Scheduled",
                    "We are excited to host our quarterly town hall this Thursday at 3 PM EST. All department leads will share roadmap updates.",
                    Priority.HIGH,
                    LocalDateTime.now().minusDays(1),
                    "System Admin"
            ));

            announcementRepository.save(new Announcement(
                    null,
                    "📌 Updated Health & Remote Work Policy",
                    "The updated hybrid work policy guidelines are now active in the portal. Please review your department specifics with your manager.",
                    Priority.MEDIUM,
                    LocalDateTime.now().minusDays(3),
                    "HR Team"
            ));
        }
    }
}
