package com.example.employeemanagement.controller;

import com.example.employeemanagement.dto.AttendanceDTO;
import com.example.employeemanagement.service.AttendanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping("/check-in")
    public ResponseEntity<AttendanceDTO> checkIn(Authentication authentication) {
        AttendanceDTO dto = attendanceService.checkIn(authentication.getName());
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/check-out")
    public ResponseEntity<AttendanceDTO> checkOut(Authentication authentication) {
        AttendanceDTO dto = attendanceService.checkOut(authentication.getName());
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/my")
    public ResponseEntity<List<AttendanceDTO>> getMyAttendance(Authentication authentication) {
        List<AttendanceDTO> list = attendanceService.getMyAttendance(authentication.getName());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AttendanceDTO>> getAllAttendance() {
        List<AttendanceDTO> list = attendanceService.getAllAttendance();
        return ResponseEntity.ok(list);
    }
}
