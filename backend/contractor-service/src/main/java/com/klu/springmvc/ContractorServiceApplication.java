package com.klu.springmvc;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ContractorServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ContractorServiceApplication.class, args);
        System.out.println("Contractor Service Started");
    }
}