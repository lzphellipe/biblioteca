package com.biblioteca;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BibliotecaApplication {

    public static void main(String[] args) {
        SpringApplication.run(BibliotecaApplication.class, args);
        System.out.println("\n========================================");
        System.out.println("✓ Sistema Bibliotecário - Backend Iniciado!");
        System.out.println("✓ API REST disponível em: http://localhost:8080/api");
        System.out.println("✓ Console H2 disponível em: http://localhost:8080/h2-console");
        System.out.println("========================================\n");
    }
}