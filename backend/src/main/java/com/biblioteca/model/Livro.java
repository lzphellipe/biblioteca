package com.biblioteca.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "livros")
public class Livro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titulo;

    @Column(nullable = false)
    private String autor;

    private String editora;

    private Integer ano;

    private String categoria;

    private String isbn;

    @Column(nullable = false)
    private Integer quantidade;

    @Column(nullable = false)
    private Integer disponiveis;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal multaDiaria;

    @Column(length = 1000)
    private String observacoes;

    // Construtores
    public Livro() {
    }

    public Livro(String titulo, String autor, Integer quantidade, BigDecimal multaDiaria) {
        this.titulo = titulo;
        this.autor = autor;
        this.quantidade = quantidade;
        this.disponiveis = quantidade;
        this.multaDiaria = multaDiaria;
    }

    // Getters e Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getAutor() {
        return autor;
    }

    public void setAutor(String autor) {
        this.autor = autor;
    }

    public String getEditora() {
        return editora;
    }

    public void setEditora(String editora) {
        this.editora = editora;
    }

    public Integer getAno() {
        return ano;
    }

    public void setAno(Integer ano) {
        this.ano = ano;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getIsbn() {
        return isbn;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public Integer getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(Integer quantidade) {
        this.quantidade = quantidade;
    }

    public Integer getDisponiveis() {
        return disponiveis;
    }

    public void setDisponiveis(Integer disponiveis) {
        this.disponiveis = disponiveis;
    }

    public BigDecimal getMultaDiaria() {
        return multaDiaria;
    }

    public void setMultaDiaria(BigDecimal multaDiaria) {
        this.multaDiaria = multaDiaria;
    }

    public String getObservacoes() {
        return observacoes;
    }

    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes;
    }
}