package com.example.employeemanagement.service;

import com.example.employeemanagement.dto.ReportSummaryDTO;
import com.example.employeemanagement.entity.AttendanceStatus;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.entity.LeaveStatus;
import com.example.employeemanagement.entity.Status;
import com.example.employeemanagement.repository.AttendanceRepository;
import com.example.employeemanagement.repository.EmployeeRepository;
import com.example.employeemanagement.repository.LeaveRequestRepository;
import com.example.employeemanagement.repository.PayrollRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PayrollRepository payrollRepository;

    public ReportService(EmployeeRepository employeeRepository, AttendanceRepository attendanceRepository, LeaveRequestRepository leaveRequestRepository, PayrollRepository payrollRepository) {
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.payrollRepository = payrollRepository;
    }

    @Transactional(readOnly = true)
    public ReportSummaryDTO getExecutiveReport() {
        List<Employee> allEmployees = employeeRepository.findAll();
        long totalEmployees = allEmployees.size();
        long activeEmployees = allEmployees.stream().filter(e -> e.getStatus() == Status.ACTIVE).count();
        long inactiveEmployees = totalEmployees - activeEmployees;

        LocalDate today = LocalDate.now();
        long todayPresent = attendanceRepository.countByDateAndStatus(today, AttendanceStatus.PRESENT);
        long todayLate = attendanceRepository.countByDateAndStatus(today, AttendanceStatus.LATE);
        long todayAbsent = attendanceRepository.countByDateAndStatus(today, AttendanceStatus.ABSENT);

        long pendingLeaves = leaveRequestRepository.countByStatus(LeaveStatus.PENDING);
        long approvedLeaves = leaveRequestRepository.countByStatus(LeaveStatus.APPROVED);

        double totalMonthlySalaryBudget = allEmployees.stream()
                .filter(e -> e.getStatus() == Status.ACTIVE)
                .mapToDouble(e -> e.getSalary() / 12.0)
                .sum();

        Map<String, Long> deptCounts = allEmployees.stream()
                .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()));

        Map<String, Double> deptCosts = allEmployees.stream()
                .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.summingDouble(e -> e.getSalary() / 12.0)));

        return new ReportSummaryDTO(
                totalEmployees, activeEmployees, inactiveEmployees,
                todayPresent, todayLate, todayAbsent,
                pendingLeaves, approvedLeaves,
                totalMonthlySalaryBudget,
                deptCounts, deptCosts
        );
    }
}
