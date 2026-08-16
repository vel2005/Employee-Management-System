package com.example.employeemanagement.service;

import com.example.employeemanagement.dto.PayrollDTO;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.entity.Payroll;
import com.example.employeemanagement.entity.PayrollStatus;
import com.example.employeemanagement.entity.Status;
import com.example.employeemanagement.entity.User;
import com.example.employeemanagement.exception.BadRequestException;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.EmployeeRepository;
import com.example.employeemanagement.repository.PayrollRepository;
import com.example.employeemanagement.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public PayrollService(PayrollRepository payrollRepository, EmployeeRepository employeeRepository, UserRepository userRepository) {
        this.payrollRepository = payrollRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public PayrollDTO generatePayroll(Long employeeId, String month, Integer year, Double allowances, Double deductions) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        Optional<Payroll> existing = payrollRepository.findByEmployeeIdAndMonthAndYear(employeeId, month, year);
        if (existing.isPresent()) {
            throw new BadRequestException("Payroll for " + month + " " + year + " already generated for employee: " + employee.getName());
        }

        double basic = employee.getSalary() / 12.0;
        double allow = (allowances != null) ? allowances : basic * 0.10;
        double deduct = (deductions != null) ? deductions : basic * 0.05;
        double net = basic + allow - deduct;

        Payroll payroll = new Payroll(
                null, month, year, basic, allow, deduct, net,
                PayrollStatus.GENERATED, LocalDate.now(), employee
        );

        Payroll saved = payrollRepository.save(payroll);
        return mapToDTO(saved);
    }

    @Transactional
    public List<PayrollDTO> generateAllPayrolls(String month, Integer year) {
        List<Employee> activeEmployees = employeeRepository.findAll().stream()
                .filter(e -> e.getStatus() == Status.ACTIVE)
                .collect(Collectors.toList());

        List<PayrollDTO> generated = new ArrayList<>();
        for (Employee emp : activeEmployees) {
            Optional<Payroll> existing = payrollRepository.findByEmployeeIdAndMonthAndYear(emp.getId(), month, year);
            if (existing.isEmpty()) {
                PayrollDTO dto = generatePayroll(emp.getId(), month, year, null, null);
                generated.add(dto);
            }
        }
        return generated;
    }

    @Transactional(readOnly = true)
    public List<PayrollDTO> getMyPayrolls(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not linked to user account"));

        return payrollRepository.findByEmployeeIdOrderByYearDescMonthDesc(employee.getId()).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PayrollDTO> getAllPayrolls() {
        return payrollRepository.findAllByOrderByYearDescMonthDesc().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public PayrollDTO updateStatus(Long id, PayrollStatus status) {
        Payroll payroll = payrollRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll not found with id: " + id));

        payroll.setStatus(status);
        if (status == PayrollStatus.PAID) {
            payroll.setPayDate(LocalDate.now());
        }

        Payroll updated = payrollRepository.save(payroll);
        return mapToDTO(updated);
    }

    private PayrollDTO mapToDTO(Payroll payroll) {
        return new PayrollDTO(
                payroll.getId(),
                payroll.getMonth(),
                payroll.getYear(),
                payroll.getBasicSalary(),
                payroll.getAllowances(),
                payroll.getDeductions(),
                payroll.getNetSalary(),
                payroll.getStatus(),
                payroll.getPayDate(),
                payroll.getEmployee().getId(),
                payroll.getEmployee().getName(),
                payroll.getEmployee().getDepartment(),
                payroll.getEmployee().getDesignation()
        );
    }
}
