package com.example.employeemanagement.controller;

import com.example.employeemanagement.dto.ReportSummaryDTO;
import com.example.employeemanagement.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasRole('ADMIN')")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/summary")
    public ResponseEntity<ReportSummaryDTO> getExecutiveReport() {
        ReportSummaryDTO summary = reportService.getExecutiveReport();
        return ResponseEntity.ok(summary);
    }
}
