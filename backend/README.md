# 📚 Sistema Bibliotecário - Full Stack

Sistema completo de gerenciamento de acervo literário com empréstimos e controle de multas.

## 🏗️ Arquitetura

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Java 17 + Spring Boot 3.2.0
- **Banco de Dados**: H2 Database (em memória)
- **API**: REST

## 📁 Estrutura do Projeto

```
projeto/
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/
│   │       │       └── biblioteca/
│   │       │           ├── BibliotecaApplication.java
│   │       │           ├── config/
│   │       │           │   └── CorsConfig.java
│   │       │           ├── model/
│   │       │           │   ├── Livro.java
│   │       │           │   ├── Usuario.java
│   │       │           │   └── Emprestimo.java
│   │       │           ├── repository/
│   │       │           │   ├── LivroRepository.java
│   │       │           │   ├── UsuarioRepository.java
│   │       │           │   └── EmprestimoRepository.java
│   │       │           └── controller/
│   │       │               ├── LivroController.java
│   │       │               ├── UsuarioController.java
│   │       │               └── EmprestimoController.java
│   │       └── resources/
│   │           └── application.properties
│   └── pom.xml
│
└── frontend/
    ├── login.html
    ├── index.html
    ├── styles.css
    └── script.js
```

## 🚀 Como Executar

### Pré-requisitos

- Java 17 ou superior
- Maven 3.6+
- Navegador Web moderno
- Live Server (VS Code) ou servidor HTTP simples

### 1. Backend (Spring Boot)

```bash
# Navegue até a pasta do backend
cd backend

# Execute com Maven
mvn spring-boot:run

# Ou compile e execute o JAR
mvn clean package
java -jar target/sistema-biblioteca-1.0.0.jar
```

O backend estará disponível em: `http://localhost:8080`

### 2. Frontend

**Opção 1: Live Server (VS Code)**
1. Instale a extensão "Live Server" no VS Code
2. Clique com botão direito em `login.html`
3. Selecione "Open with Live Server"

**Opção 2: Servidor HTTP Python**
```bash
# Python 3
cd frontend
python -m http.server 5500

# Acesse: http://localhost:5500/login.html
```

**Opção 3: Node.js http-server**
```bash
npm install -g http-server
cd frontend
http-server -p 5500

# Acesse: http://localhost:5500/login.html
```

## 🔐 Credenciais de Acesso

- **Usuário**: `admin`
- **Senha**: `admin123`

## 📡 Endpoints da API

### Livros
- `GET /api/livros` - Listar todos os livros
- `GET /api/livros/{id}` - Buscar livro por ID
- `GET /api/livros/buscar?query={texto}` - Buscar livros por título
- `POST /api/livros` - Criar novo livro
- `PUT /api/livros/{id}` - Atualizar livro
- `DELETE /api/livros/{id}` - Deletar livro

### Usuários
- `GET /api/usuarios` - Listar todos os usuários
- `GET /api/usuarios/{id}` - Buscar usuário por ID
- `GET /api/usuarios/buscar?query={texto}` - Buscar usuários por nome
- `POST /api/usuarios` - Criar novo usuário
- `PUT /api/usuarios/{id}` - Atualizar usuário
- `DELETE /api/usuarios/{id}` - Deletar usuário

### Empréstimos
- `GET /api/emprestimos` - Listar todos os empréstimos
- `GET /api/emprestimos/ativos` - Listar empréstimos ativos
- `GET /api/emprestimos/{id}` - Buscar empréstimo por ID
- `POST /api/emprestimos` - Criar novo empréstimo
- `PUT /api/emprestimos/{id}/devolver` - Devolver livro
- `DELETE /api/emprestimos/{id}` - Deletar empréstimo

## 🗄️ Console H2 Database

Para acessar o console do banco de dados H2:

1. Acesse: `http://localhost:8080/h2-console`
2. Configure:
    - **JDBC URL**: `jdbc:h2:mem:bibliotecario`
    - **Username**: `sa`
    - **Password**: (deixe em branco)
3. Clique em "Connect"

## 🛠️ Tecnologias Utilizadas

### Backend
- Spring Boot 3.2.0
- Spring Data JPA
- H2 Database
- Maven

### Frontend
- HTML5
- CSS3
- JavaScript ES6+
- Fetch API

## ✨ Funcionalidades

### Gerenciamento de Livros
- ✅ Cadastro de livros com informações completas
- ✅ Controle de quantidade e disponibilidade
- ✅ Busca por título, autor, categoria ou ISBN
- ✅ Configuração de multa diária por livro

### Gerenciamento de Usuários
- ✅ Cadastro de usuários com CPF único
- ✅ Informações de contato completas
- ✅ Visualização de empréstimos ativos por usuário

### Sistema de Empréstimos
- ✅ Registro de empréstimos com data de devolução
- ✅ Cálculo automático de multas por atraso
- ✅ Controle de livros disponíveis
- ✅ Histórico completo de empréstimos
- ✅ Devolução com registro de multas

### Dashboard
- ✅ Estatísticas em tempo real
- ✅ Alertas de empréstimos atrasados
- ✅ Últimos empréstimos realizados

## 🔧 Configurações

### Alterar Porta do Backend

Edite o arquivo `application.properties`:
```properties
server.port=8080
```

### Configurar CORS

Edite `CorsConfig.java` para permitir outras origens:
```java
.allowedOrigins("http://localhost:5500", "http://seu-dominio.com")
```

## 📝 Exemplos de Requisições

### Criar Livro
```json
POST /api/livros
{
  "titulo": "1984",
  "autor": "George Orwell",
  "editora": "Companhia das Letras",
  "ano": 2009,
  "categoria": "Ficção",
  "isbn": "9788535914849",
  "quantidade": 3,
  "multaDiaria": 2.00,
  "observacoes": "Edição comemorativa"
}
```

### Criar Empréstimo
```json
POST /api/emprestimos
{
  "livroId": 1,
  "usuarioId": 1,
  "dataDevolucaoPrevista": "2025-10-15T00:00:00",
  "observacoes": "Primeira renovação"
}
```

## 🐛 Solução de Problemas

### CORS Error
Verifique se:
1. O backend está rodando na porta 8080
2. O frontend está em localhost:5500
3. A configuração CORS está correta

### Conexão Recusada
Certifique-se de que:
1. O backend está rodando
2. A URL da API no frontend está correta (`http://localhost:8080/api`)

## 📦 Build para Produção

```bash
# Compilar o backend
cd backend
mvn clean package

# O arquivo JAR estará em target/sistema-biblioteca-1.0.0.jar
```

Para produção, recomenda-se:
- Usar PostgreSQL ou MySQL ao invés do H2
- Configurar HTTPS
- Adicionar autenticação JWT
- Implementar cache com Redis

## 👥 Contribuidores

- Equipe de Desenvolvimento - Projeto Integrador II - Univesp

## 📄 Licença

Este projeto é parte de um trabalho acadêmico.

---

Desenvolvido com ❤️ para o Projeto Integrador II - Univesp