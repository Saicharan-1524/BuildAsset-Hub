package com.klu.springmvc.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.klu.springmvc.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByRentalId(Long rentalId);

    List<Payment> findByUserId(Long userId);

    List<Payment> findByStatus(String status);
}