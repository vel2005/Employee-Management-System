package com.example.employeemanagement.service;

import com.example.employeemanagement.dto.LeaveApprovalDTO;
import com.example.employeemanagement.dto.LeaveRequestDTO;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.entity.LeaveRequest;
import com.example.employeemanagement.entity.LeaveStatus;
import com.example.employeemanagement.entity.User;
import com.example.employeemanagement.exception.BadRequestException;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.EmployeeRepository;
import com.example.employeemanagement.repository.LeaveRequestRepository;
import com.example.employeemanagement.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public LeaveService(LeaveRequestRepository leaveRequestRepository, EmployeeRepository employeeRepository, UserRepository userRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public LeaveRequestDTO applyLeave(String username, LeaveRequestDTO dto) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not linked to user account"));

        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new BadRequestException("Leave end date cannot be before start date");
        }

        LeaveRequest leaveRequest = new LeaveRequest(
                null,
                dto.getLeaveType(),
                dto.getStartDate(),
                dto.getEndDate(),
                dto.getReason(),
                LeaveStatus.PENDING,
                null,
                employee
        );

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestDTO> getMyLeaves(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not linked to user account"));

        return leaveRequestRepository.findByEmployeeIdOrderByStartDateDesc(employee.getId()).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestDTO> getAllLeaves() {
        return leaveRequestRepository.findAllByOrderByStartDateDesc().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestDTO> getPendingLeaves() {
        return leaveRequestRepository.findByStatusOrderByStartDateDesc(LeaveStatus.PENDING).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public LeaveRequestDTO approveOrRejectLeave(Long id, LeaveApprovalDTO approvalDTO) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found with id: " + id));

        leaveRequest.setStatus(approvalDTO.getStatus());
        if (approvalDTO.getAdminComment() != null) {
            leaveRequest.setAdminComment(approvalDTO.getAdminComment());
        }

        LeaveRequest updated = leaveRequestRepository.save(leaveRequest);
        return mapToDTO(updated);
    }

    private LeaveRequestDTO mapToDTO(LeaveRequest leaveRequest) {
        return new LeaveRequestDTO(
                leaveRequest.getId(),
                leaveRequest.getLeaveType(),
                leaveRequest.getStartDate(),
                leaveRequest.getEndDate(),
                leaveRequest.getReason(),
                leaveRequest.getStatus(),
                leaveRequest.getAdminComment(),
                leaveRequest.getEmployee().getId(),
                leaveRequest.getEmployee().getName()
        );
    }
}
