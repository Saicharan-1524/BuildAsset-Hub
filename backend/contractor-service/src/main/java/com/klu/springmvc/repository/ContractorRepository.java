package com.klu.springmvc.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.klu.springmvc.entity.Contractor;

public interface ContractorRepository extends JpaRepository<Contractor, Long> {

    List<Contractor> findByUserId(Long userId);

    List<Contractor> findByStatus(String status);

    List<Contractor> findByCompanyName(String companyName);
}