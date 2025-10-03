package com.biblioteca.controller;

import com.biblioteca.model.Livro;
import com.biblioteca.repository.LivroRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/livros")
@CrossOrigin(origins = "*")
public class LivroController {

    @Autowired
    private LivroRepository livroRepository;

    // Listar todos os livros
    @GetMapping
    public List<Livro> listarTodos() {
        return livroRepository.findAll();
    }

    // Buscar livro por ID
    @GetMapping("/{id}")
    public ResponseEntity<Livro> buscarPorId(@PathVariable Long id) {
        return livroRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Buscar livros por título
    @GetMapping("/buscar")
    public List<Livro> buscarPorTitulo(@RequestParam String query) {
        return livroRepository.findByTituloContainingIgnoreCase(query);
    }

    // Criar novo livro
    @PostMapping
    public ResponseEntity<Livro> criar(@RequestBody Livro livro) {
        livro.setDisponiveis(livro.getQuantidade());
        Livro novoLivro = livroRepository.save(livro);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoLivro);
    }

    // Atualizar livro
    @PutMapping("/{id}")
    public ResponseEntity<Livro> atualizar(@PathVariable Long id, @RequestBody Livro livroAtualizado) {
        return livroRepository.findById(id)
                .map(livro -> {
                    livro.setTitulo(livroAtualizado.getTitulo());
                    livro.setAutor(livroAtualizado.getAutor());
                    livro.setEditora(livroAtualizado.getEditora());
                    livro.setAno(livroAtualizado.getAno());
                    livro.setCategoria(livroAtualizado.getCategoria());
                    livro.setIsbn(livroAtualizado.getIsbn());
                    livro.setQuantidade(livroAtualizado.getQuantidade());
                    livro.setMultaDiaria(livroAtualizado.getMultaDiaria());
                    livro.setObservacoes(livroAtualizado.getObservacoes());
                    return ResponseEntity.ok(livroRepository.save(livro));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Deletar livro
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        return livroRepository.findById(id)
                .map(livro -> {
                    livroRepository.delete(livro);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}