package com.example.employeemanagement.controller;

import com.example.employeemanagement.dto.LeaveApprovalDTO;
import com.example.employeemanagement.dto.LeaveRequestDTO;
import com.example.employeemanagement.service.LeaveService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @PostMapping
    public ResponseEntity<LeaveRequestDTO> applyLeave(Authentication authentication, @Valid @RequestBody LeaveRequestDTO dto) {
        LeaveRequestDTO created = leaveService.applyLeave(authentication.getName(), dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/my")
    public ResponseEntity<List<LeaveRequestDTO>> getMyLeaves(Authentication authentication) {
        List<LeaveRequestDTO> list = leaveService.getMyLeaves(authentication.getName());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<LeaveRequestDTO>> getAllLeaves() {
        List<LeaveRequestDTO> list = leaveService.getAllLeaves();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<LeaveRequestDTO>> getPendingLeaves() {
        List<LeaveRequestDTO> list = leaveService.getPendingLeaves();
        return ResponseEntity.ok(list);
    }

    @PutMapping("/{id}/approval")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LeaveRequestDTO> approveOrRejectLeave(@PathVariable Long id, @Valid @RequestBody LeaveApprovalDTO approvalDTO) {
        LeaveRequestDTO updated = leaveService.approveOrRejectLeave(id, approvalDTO);
        return ResponseEntity.ok(updated);
    }
}
