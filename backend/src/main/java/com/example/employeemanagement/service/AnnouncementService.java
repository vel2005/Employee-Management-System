package com.example.employeemanagement.service;

import com.example.employeemanagement.dto.AnnouncementDTO;
import com.example.employeemanagement.entity.Announcement;
import com.example.employeemanagement.entity.Priority;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.AnnouncementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;

    public AnnouncementService(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    @Transactional
    public AnnouncementDTO createAnnouncement(String authorName, AnnouncementDTO dto) {
        Announcement announcement = new Announcement(
                null,
                dto.getTitle(),
                dto.getContent(),
                dto.getPriority() != null ? dto.getPriority() : Priority.MEDIUM,
                LocalDateTime.now(),
                authorName
        );

        Announcement saved = announcementRepository.save(announcement);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDTO> getAllAnnouncements() {
        return announcementRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found with id: " + id));
        announcementRepository.delete(announcement);
    }

    private AnnouncementDTO mapToDTO(Announcement announcement) {
        return new AnnouncementDTO(
                announcement.getId(),
                announcement.getTitle(),
                announcement.getContent(),
                announcement.getPriority(),
                announcement.getCreatedAt(),
                announcement.getAuthorName()
        );
    }
}
