package com.biblioteca.controller;

import com.biblioteca.model.Emprestimo;
import com.biblioteca.model.Livro;
import com.biblioteca.model.Usuario;
import com.biblioteca.repository.EmprestimoRepository;
import com.biblioteca.repository.LivroRepository;
import com.biblioteca.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/emprestimos")
@CrossOrigin(origins = "*")
public class EmprestimoController {

    @Autowired
    private EmprestimoRepository emprestimoRepository;

    @Autowired
    private LivroRepository livroRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    // Listar todos os empréstimos
    @GetMapping
    public List<Map<String, Object>> listarTodos() {
        List<Emprestimo> emprestimos = emprestimoRepository.findAll();
        return converterParaDTO(emprestimos);
    }

    // Listar empréstimos ativos
    @GetMapping("/ativos")
    public List<Map<String, Object>> listarAtivos() {
        List<Emprestimo> emprestimos = emprestimoRepository.findByStatus(Emprestimo.StatusEmprestimo.ATIVO);
        return converterParaDTO(emprestimos);
    }

    // Buscar empréstimo por ID
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> buscarPorId(@PathVariable Long id) {
        return emprestimoRepository.findById(id)
                .map(emprestimo -> ResponseEntity.ok(converterParaDTOSimples(emprestimo)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Criar novo empréstimo
    @PostMapping
    public ResponseEntity<?> criar(@RequestBody Map<String, Object> emprestimoData) {
        try {
            Long livroId = Long.valueOf(emprestimoData.get("livroId").toString());
            Long usuarioId = Long.valueOf(emprestimoData.get("usuarioId").toString());
            String dataDevolucaoStr = emprestimoData.get("dataDevolucaoPrevista").toString();

            Livro livro = livroRepository.findById(livroId)
                    .orElseThrow(() -> new RuntimeException("Livro não encontrado"));

            Usuario usuario = usuarioRepository.findById(usuarioId)
                    .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

            if (livro.getDisponiveis() <= 0) {
                return ResponseEntity.badRequest().body("Livro não disponível para empréstimo");
            }

            LocalDateTime dataDevolucao = LocalDateTime.parse(dataDevolucaoStr);

            Emprestimo emprestimo = new Emprestimo(livro, usuario, dataDevolucao);

            if (emprestimoData.containsKey("observacoes")) {
                emprestimo.setObservacoes(emprestimoData.get("observacoes").toString());
            }

            // Reduzir livros disponíveis
            livro.setDisponiveis(livro.getDisponiveis() - 1);
            livroRepository.save(livro);

            Emprestimo novoEmprestimo = emprestimoRepository.save(emprestimo);
            return ResponseEntity.status(HttpStatus.CREATED).body(converterParaDTOSimples(novoEmprestimo));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao criar empréstimo: " + e.getMessage());
        }
    }

    // Devolver livro
    @PutMapping("/{id}/devolver")
    public ResponseEntity<?> devolver(@PathVariable Long id) {
        try {
            Emprestimo emprestimo = emprestimoRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Empréstimo não encontrado"));

            if (emprestimo.getStatus() != Emprestimo.StatusEmprestimo.ATIVO) {
                return ResponseEntity.badRequest().body("Empréstimo já foi finalizado");
            }

            LocalDateTime agora = LocalDateTime.now();
            emprestimo.setDataDevolucaoReal(agora);

            // Calcular multa
            long diasAtraso = ChronoUnit.DAYS.between(emprestimo.getDataDevolucaoPrevista(), agora);
            if (diasAtraso > 0) {
                BigDecimal valorMulta = emprestimo.getMultaDiaria().multiply(BigDecimal.valueOf(diasAtraso));
                emprestimo.setValorMulta(valorMulta);
                emprestimo.setStatus(Emprestimo.StatusEmprestimo.DEVOLVIDO_ATRASADO);
            } else {
                emprestimo.setValorMulta(BigDecimal.ZERO);
                emprestimo.setStatus(Emprestimo.StatusEmprestimo.DEVOLVIDO);
            }

            // Aumentar livros disponíveis
            Livro livro = emprestimo.getLivro();
            livro.setDisponiveis(livro.getDisponiveis() + 1);
            livroRepository.save(livro);

            Emprestimo emprestimoAtualizado = emprestimoRepository.save(emprestimo);
            return ResponseEntity.ok(converterParaDTOSimples(emprestimoAtualizado));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao devolver livro: " + e.getMessage());
        }
    }

    // Deletar empréstimo (apenas se não estiver ativo)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        return emprestimoRepository.findById(id)
                .map(emprestimo -> {
                    if (emprestimo.getStatus() == Emprestimo.StatusEmprestimo.ATIVO) {
                        return ResponseEntity.badRequest().body("Não é possível deletar um empréstimo ativo");
                    }
                    emprestimoRepository.delete(emprestimo);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Converter para DTO (Data Transfer Object)
    private List<Map<String, Object>> converterParaDTO(List<Emprestimo> emprestimos) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Emprestimo emprestimo : emprestimos) {
            result.add(converterParaDTOSimples(emprestimo));
        }
        return result;
    }

    private Map<String, Object> converterParaDTOSimples(Emprestimo emprestimo) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", emprestimo.getId());
        dto.put("livroId", emprestimo.getLivro().getId());
        dto.put("livroTitulo", emprestimo.getLivro().getTitulo());
        dto.put("usuarioId", emprestimo.getUsuario().getId());
        dto.put("usuarioNome", emprestimo.getUsuario().getNome());
        dto.put("dataEmprestimo", emprestimo.getDataEmprestimo().toString());
        dto.put("dataDevolucaoPrevista", emprestimo.getDataDevolucaoPrevista().toString());
        dto.put("dataDevolucaoReal", emprestimo.getDataDevolucaoReal() != null ? emprestimo.getDataDevolucaoReal().toString() : null);
        dto.put("multaDiaria", emprestimo.getMultaDiaria());
        dto.put("valorMulta", emprestimo.getValorMulta());
        dto.put("status", emprestimo.getStatus().name().toLowerCase());
        dto.put("observacoes", emprestimo.getObservacoes());
        return dto;
    }
}