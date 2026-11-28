package com.klu.springmvc.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.klu.springmvc.entity.Dispatch;

public interface DispatchRepository extends JpaRepository<Dispatch, Long> {

    List<Dispatch> findByRentalId(Long rentalId);

    List<Dispatch> findByEquipmentId(Long equipmentId);

    List<Dispatch> findByStatus(String status);
}