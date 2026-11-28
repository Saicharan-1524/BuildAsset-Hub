package com.klu.springmvc.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klu.springmvc.entity.Equipment;
import com.klu.springmvc.repository.EquipmentRepository;

@Service
public class EquipmentService {

    private final EquipmentRepository repository;

    public EquipmentService(EquipmentRepository repository) {
        this.repository = repository;
    }

    public List<Equipment> getAllEquipment() {
        return repository.findAll();
    }

    public Equipment getEquipmentById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Equipment addEquipment(Equipment equipment) {
        return repository.save(equipment);
    }

    public Equipment updateEquipment(Long id, Equipment equipment) {

        Equipment existing = repository.findById(id).orElse(null);

        if (existing != null) {

            existing.setName(equipment.getName());
            existing.setType(equipment.getType());
            existing.setModel(equipment.getModel());
            existing.setDescription(equipment.getDescription());
            existing.setLocation(equipment.getLocation());
            existing.setPricePerDay(equipment.getPricePerDay());
            existing.setStatus(equipment.getStatus());

            return repository.save(existing);
        }

        return null;
    }

    public void deleteEquipment(Long id) {
        repository.deleteById(id);
    }

    public List<Equipment> getByStatus(String status) {
        return repository.findByStatus(status);
    }

    public List<Equipment> getByType(String type) {
        return repository.findByType(type);
    }
}