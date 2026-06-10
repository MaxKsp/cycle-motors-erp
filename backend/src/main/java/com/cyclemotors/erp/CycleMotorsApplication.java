package com.cyclemotors.erp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CycleMotorsApplication {
    public static void main(String[] args) {
        SpringApplication.run(CycleMotorsApplication.class, args);
    }
}
