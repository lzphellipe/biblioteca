// ============================================
// CONFIGURAÇÃO DA API
// ============================================

const API_URL = 'http://localhost:8080/api';

// ============================================
// VERIFICAÇÃO DE AUTENTICAÇÃO
// ============================================

window.addEventListener('DOMContentLoaded', function() {
    const usuarioLogado = localStorage.getItem('usuarioLogado');

    if (!usuarioLogado) {
        window.location.href = 'login.html';
    } else {
        const usuario = JSON.parse(usuarioLogado);
        document.getElementById('nomeUsuarioLogado').textContent = usuario.nome;

        // Carregar dados do backend
        atualizarDashboard();
    }
});

function fazerLogout() {
    if (confirm('Deseja realmente sair do sistema?')) {
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'login.html';
    }
}

// ============================================
// VARIÁVEIS GLOBAIS
// ============================================

let livros = [];
let usuarios = [];
let emprestimos = [];
let sidebarOpen = true;

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Erro na requisição:', error);
        alert('Erro ao comunicar com o servidor. Verifique se o backend está rodando.');
        throw error;
    }
}

// ============================================
// NAVEGAÇÃO
// ============================================

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    sidebarOpen = !sidebarOpen;

    if (sidebarOpen) {
        sidebar.classList.remove('closed');
        mainContent.classList.remove('expanded');
    } else {
        sidebar.classList.add('closed');
        mainContent.classList.add('expanded');
    }
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu-link').forEach(b => b.classList.remove('active'));

    document.getElementById(sectionId).classList.add('active');
    event.target.closest('.menu-link').classList.add('active');

    if (sectionId === 'dashboard') {
        atualizarDashboard();
    } else if (sectionId === 'acervo') {
        carregarLivros();
    } else if (sectionId === 'usuarios') {
        carregarUsuarios();
    } else if (sectionId === 'emprestimos') {
        carregarEmprestimos();
    }
}

// ============================================
// CADASTRO DE USUÁRIOS
// ============================================

document.getElementById('formUsuario').addEventListener('submit', async function(e) {
    e.preventDefault();

    const usuario = {
        nome: document.getElementById('nomeUsuario').value,
        cpf: document.getElementById('cpfUsuario').value,
        telefone: document.getElementById('telefoneUsuario').value,
        email: document.getElementById('emailUsuario').value,
        endereco: document.getElementById('enderecoUsuario').value
    };

    try {
        await fetchAPI('/usuarios', {
            method: 'POST',
            body: JSON.stringify(usuario)
        });

        const alert = document.getElementById('successAlertUsuario');
        alert.classList.add('show');
        setTimeout(() => alert.classList.remove('show'), 3000);

        document.getElementById('formUsuario').reset();
        carregarUsuarios();
        atualizarDashboard();
    } catch (error) {
        alert('Erro ao cadastrar usuário');
    }
});

async function carregarUsuarios() {
    try {
        usuarios = await fetchAPI('/usuarios');
        renderizarTabelaUsuarios();
    } catch (error) {
        console.error('Erro ao carregar usuários:', error);
    }
}

function buscarUsuarios() {
    const filtro = document.getElementById('searchUsuario').value;
    renderizarTabelaUsuarios(filtro);
}

function renderizarTabelaUsuarios(filtro = '') {
    const container = document.getElementById('tabelaUsuarios');

    let usuariosFiltrados = usuarios;

    if (filtro) {
        usuariosFiltrados = usuarios.filter(u =>
            u.nome.toLowerCase().includes(filtro.toLowerCase()) ||
            u.cpf.includes(filtro)
        );
    }

    if (usuariosFiltrados.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">👥</div>
                <h3>Nenhum usuário encontrado</h3>
                <p>${filtro ? 'Tente uma busca diferente' : 'Cadastre o primeiro usuário'}</p>
            </div>
        `;
        return;
    }

    const emprestimosAtivos = emprestimos.filter(e => e.status === 'ativo');

    const html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Nome</th>
                    <th>CPF</th>
                    <th>Telefone</th>
                    <th>E-mail</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${usuariosFiltrados.map(u => {
                    const emprestimosUsuario = emprestimosAtivos.filter(e => e.usuarioId === u.id);
                    return `
                        <tr>
                            <td><strong>${u.nome}</strong></td>
                            <td>${u.cpf}</td>
                            <td>${u.telefone || '-'}</td>
                            <td>${u.email || '-'}</td>
                            <td>
                                <span class="badge ${emprestimosUsuario.length > 0 ? 'badge-info' : 'badge-success'}">
                                    ${emprestimosUsuario.length} empréstimo(s) ativo(s)
                                </span>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;

    container.innerHTML = html;
}

// ============================================
// CADASTRO DE LIVROS
// ============================================

document.getElementById('formCadastro').addEventListener('submit', async function(e) {
    e.preventDefault();

    const livro = {
        titulo: document.getElementById('titulo').value,
        autor: document.getElementById('autor').value,
        editora: document.getElementById('editora').value,
        ano: parseInt(document.getElementById('ano').value) || null,
        categoria: document.getElementById('categoria').value,
        isbn: document.getElementById('isbn').value,
        quantidade: parseInt(document.getElementById('quantidade').value),
        multaDiaria: parseFloat(document.getElementById('multaDiaria').value),
        observacoes: document.getElementById('observacoes').value
    };

    try {
        await fetchAPI('/livros', {
            method: 'POST',
            body: JSON.stringify(livro)
        });

        const alert = document.getElementById('successAlert');
        alert.classList.add('show');
        setTimeout(() => alert.classList.remove('show'), 3000);

        document.getElementById('formCadastro').reset();
        atualizarDashboard();
    } catch (error) {
        alert('Erro ao cadastrar livro');
    }
});

// ============================================
// GESTÃO DE ACERVO
// ============================================

async function carregarLivros() {
    try {
        livros = await fetchAPI('/livros');
        renderizarTabelaLivros();
    } catch (error) {
        console.error('Erro ao carregar livros:', error);
    }
}

function buscarLivros() {
    const filtro = document.getElementById('searchInput').value;
    renderizarTabelaLivros(filtro);
}

function renderizarTabelaLivros(filtro = '') {
    const container = document.getElementById('tabelaLivros');

    let livrosFiltrados = livros;

    if (filtro) {
        livrosFiltrados = livros.filter(l =>
            l.titulo.toLowerCase().includes(filtro.toLowerCase()) ||
            l.autor.toLowerCase().includes(filtro.toLowerCase()) ||
            (l.categoria && l.categoria.toLowerCase().includes(filtro.toLowerCase())) ||
            (l.isbn && l.isbn.toLowerCase().includes(filtro.toLowerCase()))
        );
    }

    if (livrosFiltrados.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📚</div>
                <h3>Nenhum livro encontrado</h3>
                <p>${filtro ? 'Tente uma busca diferente' : 'Cadastre o primeiro livro do acervo'}</p>
            </div>
        `;
        return;
    }

    const html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Título</th>
                    <th>Autor</th>
                    <th>Categoria</th>
                    <th>Total</th>
                    <th>Disponíveis</th>
                    <th>Multa/Dia</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${livrosFiltrados.map(livro => `
                    <tr>
                        <td><strong>${livro.titulo}</strong></td>
                        <td>${livro.autor}</td>
                        <td>${livro.categoria || '-'}</td>
                        <td>${livro.quantidade}</td>
                        <td>
                            <span class="badge ${livro.disponiveis > 0 ? 'badge-success' : 'badge-danger'}">
                                ${livro.disponiveis} unid.
                            </span>
                        </td>
                        <td>R$ ${livro.multaDiaria.toFixed(2)}</td>
                        <td>
                            <button class="btn-action btn-success"
                                    onclick="abrirModalEmprestar(${livro.id})"
                                    ${livro.disponiveis === 0 ? 'disabled' : ''}>
                                Emprestar
                            </button>
                            <button class="btn-action btn-danger" onclick="excluirLivro(${livro.id})">Excluir</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    container.innerHTML = html;
}

async function excluirLivro(id) {
    const emprestimosDoLivro = emprestimos.filter(e => e.livroId === id && e.status === 'ativo');

    if (emprestimosDoLivro.length > 0) {
        alert('Não é possível excluir este livro. Existem empréstimos ativos.');
        return;
    }

    if (confirm('Tem certeza que deseja excluir este livro do acervo?')) {
        try {
            await fetchAPI(`/livros/${id}`, { method: 'DELETE' });
            carregarLivros();
            atualizarDashboard();
        } catch (error) {
            alert('Erro ao excluir livro');
        }
    }
}

// ============================================
// EMPRÉSTIMOS
// ============================================

async function carregarEmprestimos() {
    try {
        emprestimos = await fetchAPI('/emprestimos');
        renderizarEmprestimos();
    } catch (error) {
        console.error('Erro ao carregar empréstimos:', error);
    }
}

function abrirModalEmprestar(livroId) {
    if (usuarios.length === 0) {
        alert('Cadastre pelo menos um usuário antes de realizar empréstimos.');
        return;
    }

    document.getElementById('livroIdEmprestar').value = livroId;

    const select = document.getElementById('usuarioEmprestar');
    select.innerHTML = '<option value="">Selecione um usuário...</option>' +
        usuarios.map(u => `<option value="${u.id}">${u.nome} - ${u.cpf}</option>`).join('');

    const hoje = new Date().toISOString().split('T')[0];
    document.getElementById('dataDevolucao').min = hoje;

    document.getElementById('modalEmprestar').classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
    if (modalId === 'modalEmprestar') {
        document.getElementById('formEmprestar').reset();
    }
}

document.getElementById('formEmprestar').addEventListener('submit', async function(e) {
    e.preventDefault();

    const livroId = parseInt(document.getElementById('livroIdEmprestar').value);
    const usuarioId = parseInt(document.getElementById('usuarioEmprestar').value);
    const dataDevolucao = document.getElementById('dataDevolucao').value;
    const obs = document.getElementById('obsEmprestar').value;

    const emprestimo = {
        livroId: livroId,
        usuarioId: usuarioId,
        dataDevolucaoPrevista: new Date(dataDevolucao).toISOString(),
        observacoes: obs
    };

    try {
        await fetchAPI('/emprestimos', {
            method: 'POST',
            body: JSON.stringify(emprestimo)
        });

        closeModal('modalEmprestar');
        atualizarDashboard();
        carregarLivros();

        const usuario = usuarios.find(u => u.id === usuarioId);
        const livro = livros.find(l => l.id === livroId);
        alert(`✓ Empréstimo realizado com sucesso!\nUsuário: ${usuario.nome}\nLivro: ${livro.titulo}\nDevolução: ${new Date(dataDevolucao).toLocaleDateString()}`);
    } catch (error) {
        alert('Erro ao realizar empréstimo');
    }
});

async function devolverLivro(emprestimoId) {
    const emprestimo = emprestimos.find(e => e.id === emprestimoId);
    if (!emprestimo || emprestimo.status !== 'ativo') return;

    const hoje = new Date();
    const dataDevolucaoPrevista = new Date(emprestimo.dataDevolucaoPrevista);

    const diasAtraso = Math.max(0, Math.ceil((hoje - dataDevolucaoPrevista) / (1000 * 60 * 60 * 24)));
    const valorMulta = diasAtraso * emprestimo.multaDiaria;

    if (confirm(`Confirmar devolução?\n\nDias de atraso: ${diasAtraso}\nValor da multa: R$ ${valorMulta.toFixed(2)}`)) {
        try {
            await fetchAPI(`/emprestimos/${emprestimoId}/devolver`, {
                method: 'PUT'
            });

            atualizarDashboard();
            carregarEmprestimos();

            if (valorMulta > 0) {
                alert(`✓ Devolução registrada!\nMulta: R$ ${valorMulta.toFixed(2)}`);
            } else {
                alert('✓ Devolução registrada sem multa!');
            }
        } catch (error) {
            alert('Erro ao devolver livro');
        }
    }
}

function renderizarEmprestimos() {
    renderizarEmprestimosAtivos();
    renderizarHistoricoEmprestimos();
}

function renderizarEmprestimosAtivos() {
    const container = document.getElementById('tabelaEmprestimosAtivos');
    const emprestimosAtivos = emprestimos.filter(e => e.status === 'ativo');

    if (emprestimosAtivos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔄</div>
                <h3>Nenhum empréstimo ativo</h3>
                <p>Realize empréstimos na seção de Acervo</p>
            </div>
        `;
        return;
    }

    const hoje = new Date();

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Livro</th>
                    <th>Usuário</th>
                    <th>Empréstimo</th>
                    <th>Devolução Prevista</th>
                    <th>Status</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${emprestimosAtivos.map(e => {
                    const dataDevolucao = new Date(e.dataDevolucaoPrevista);
                    const diasRestantes = Math.ceil((dataDevolucao - hoje) / (1000 * 60 * 60 * 24));
                    const atrasado = diasRestantes < 0;
                    const multaAcumulada = atrasado ? Math.abs(diasRestantes) * e.multaDiaria : 0;

                    return `
                        <tr>
                            <td><strong>${e.livroTitulo}</strong></td>
                            <td>${e.usuarioNome}</td>
                            <td>${new Date(e.dataEmprestimo).toLocaleDateString()}</td>
                            <td>${dataDevolucao.toLocaleDateString()}</td>
                            <td>
                                <span class="badge ${atrasado ? 'badge-danger' : 'badge-success'}">
                                    ${atrasado ? `${Math.abs(diasRestantes)} dia(s) atrasado` : `${diasRestantes} dia(s) restante(s)`}
                                </span>
                                ${atrasado ? `<br><small style="color: #dd4b39;">Multa: R$ ${multaAcumulada.toFixed(2)}</small>` : ''}
                            </td>
                            <td>
                                <button class="btn-action btn-info" onclick="devolverLivro(${e.id})">Devolver</button>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

function renderizarHistoricoEmprestimos() {
    const container = document.getElementById('tabelaHistoricoEmprestimos');
    const historico = emprestimos.filter(e => e.status !== 'ativo').reverse();

    if (historico.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <h3>Nenhum empréstimo finalizado</h3>
                <p>O histórico aparecerá aqui</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Livro</th>
                    <th>Usuário</th>
                    <th>Empréstimo</th>
                    <th>Devolução</th>
                    <th>Status</th>
                    <th>Multa</th>
                </tr>
            </thead>
            <tbody>
                ${historico.map(e => `
                    <tr>
                        <td>#${e.id}</td>
                        <td><strong>${e.livroTitulo}</strong></td>
                        <td>${e.usuarioNome}</td>
                        <td>${new Date(e.dataEmprestimo).toLocaleDateString()}</td>
                        <td>${new Date(e.dataDevolucaoReal).toLocaleDateString()}</td>
                        <td>
                            <span class="badge ${e.status === 'devolvido' ? 'badge-success' : 'badge-warning'}">
                                ${e.status === 'devolvido' ? 'No Prazo' : 'Atrasado'}
                            </span>
                        </td>
                        <td style="color: ${e.valorMulta > 0 ? '#dd4b39' : '#00a65a'}; font-weight: 600;">
                            R$ ${e.valorMulta.toFixed(2)}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ============================================
// DASHBOARD
// ============================================

async function atualizarDashboard() {
    try {
        // Carregar dados do backend
        await Promise.all([
            carregarLivros(),
            carregarUsuarios(),
            carregarEmprestimos()
        ]);

        const totalLivros = livros.length;
        const emprestimosAtivos = emprestimos.filter(e => e.status === 'ativo');

        const hoje = new Date();
        const atrasados = emprestimosAtivos.filter(e => {
            const dataDevolucao = new Date(e.dataDevolucaoPrevista);
            return dataDevolucao < hoje;
        });

        document.getElementById('dashTotalLivros').textContent = totalLivros;
        document.getElementById('dashEmprestados').textContent = emprestimosAtivos.length;
        document.getElementById('dashAtrasados').textContent = atrasados.length;
        document.getElementById('dashUsuarios').textContent = usuarios.length;

        renderizarEmprestimosRecentesDashboard();
    } catch (error) {
        console.error('Erro ao atualizar dashboard:', error);
    }
}

function renderizarEmprestimosRecentesDashboard() {
    const container = document.getElementById('emprestimosRecentesTable');
    const recentes = [...emprestimos].reverse().slice(0, 5);

    if (recentes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔄</div>
                <h3>Nenhum empréstimo registrado</h3>
                <p>Os empréstimos aparecerão aqui automaticamente</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Livro</th>
                    <th>Usuário</th>
                    <th>Data</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${recentes.map(e => `
                    <tr>
                        <td><strong>${e.livroTitulo}</strong></td>
                        <td>${e.usuarioNome}</td>
                        <td>${new Date(e.dataEmprestimo).toLocaleDateString()}</td>
                        <td>
                            <span class="badge ${e.status === 'ativo' ? 'badge-info' : e.status === 'devolvido' ? 'badge-success' : 'badge-warning'}">
                                ${e.status === 'ativo' ? 'Ativo' : e.status === 'devolvido' ? 'Devolvido' : 'Devolvido c/ atraso'}
                            </span>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}