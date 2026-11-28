package com.klu.springmvc.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.klu.springmvc.entity.Equipment;

@FeignClient(name = "equipment-service")
public interface EquipmentClient {

    @GetMapping("/api/equipment/{id}")
    Equipment getEquipmentById(@PathVariable Long id);
}