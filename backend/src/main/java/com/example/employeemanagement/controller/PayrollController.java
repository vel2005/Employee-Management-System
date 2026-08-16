package com.example.employeemanagement.controller;

import com.example.employeemanagement.dto.PayrollDTO;
import com.example.employeemanagement.entity.PayrollStatus;
import com.example.employeemanagement.service.PayrollService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payrolls")
public class PayrollController {

    private final PayrollService payrollService;

    public PayrollController(PayrollService payrollService) {
        this.payrollService = payrollService;
    }

    @GetMapping("/my")
    public ResponseEntity<List<PayrollDTO>> getMyPayrolls(Authentication authentication) {
        List<PayrollDTO> list = payrollService.getMyPayrolls(authentication.getName());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PayrollDTO>> getAllPayrolls() {
        List<PayrollDTO> list = payrollService.getAllPayrolls();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/generate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PayrollDTO> generatePayroll(
            @RequestParam Long employeeId,
            @RequestParam String month,
            @RequestParam Integer year,
            @RequestParam(required = false) Double allowances,
            @RequestParam(required = false) Double deductions
    ) {
        PayrollDTO dto = payrollService.generatePayroll(employeeId, month, year, allowances, deductions);
        return new ResponseEntity<>(dto, HttpStatus.CREATED);
    }

    @PostMapping("/generate-all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PayrollDTO>> generateAllPayrolls(
            @RequestParam String month,
            @RequestParam Integer year
    ) {
        List<PayrollDTO> list = payrollService.generateAllPayrolls(month, year);
        return ResponseEntity.ok(list);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PayrollDTO> updateStatus(
            @PathVariable Long id,
            @RequestParam PayrollStatus status
    ) {
        PayrollDTO updated = payrollService.updateStatus(id, status);
        return ResponseEntity.ok(updated);
    }
}
