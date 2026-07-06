# 🏍️ Cycle Motors ERP

> Sistema de gestão completo para oficinas de motos — ordens de serviço, estoque, financeiro e portal do cliente.

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.4-brightgreen?logo=springboot)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)

---

## ✨ Funcionalidades

### Portal do Cliente
- Acompanhamento de ordens de serviço em tempo real (SSE)
- Aprovação e reprovação de orçamentos online
- Histórico completo de manutenções por moto
- Cadastro de motos com integração automática à **API FIPE**
- Notícias do setor automotivo via feed RSS
- Vitrine de motos consignadas com carrossel interativo
- PWA — instalável no celular como app nativo
- Solicitação de prévia de serviços

### Portal Administrativo
- **Pipeline Kanban** de ordens de serviço com esteira de status
- Agenda visual de OS por data
- Gestão completa de peças e estoque
- Módulo financeiro (caixa, lançamentos, métricas)
- Relatórios de produtividade em PDF
- Gestão de clientes e mecânicos
- CRUD de anúncios de motos consignadas
- Lembretes preventivos de manutenção
- Notificações em tempo real

### Backend API
- Autenticação JWT (access + refresh token)
- Rate limiting no login (proteção contra brute force)
- Proxy para API FIPE com timeout configurado
- Proxy para feed RSS de notícias
- E-mail automático em mudanças de status da OS
- Validação global via `@ControllerAdvice` + Bean Validation
- Health check via Spring Boot Actuator

---

## 🏗️ Arquitetura

```
cycle-motors-erp/
├── backend/                    # Java 21 + Spring Boot 3.3.4
│   └── src/main/java/com/cyclemotors/erp/
│       ├── domain/             # Entidades e regras de negócio (puro Java)
│       ├── application/        # Use cases / portas de entrada
│       ├── infrastructure/     # JPA, e-mail, repositórios
│       └── interfaces/         # Controllers REST
├── frontend/                   # Portal do Cliente (React 18 + Vite + Tailwind)
├── frontend-admin/             # Portal Administrativo (React 18 + Vite + Tailwind)
├── docker-compose.yml          # 4 serviços: postgres, backend, frontend, frontend-admin
└── .env.example
```

**Padrão Arquitetural:** Hexagonal (Ports & Adapters)
**Banco de Dados:** PostgreSQL 16 com migrações Flyway
**Design System:** CSS Variables dark/light mode customizado

---

## 🚀 Como Rodar

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e rodando

### Subir tudo com um comando

```bash
# Clone o repositório
git clone https://github.com/MaxKsp/cycle-motors-erp.git
cd cycle-motors-erp

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais (JWT_SECRET é obrigatório)

# Suba todos os serviços
docker compose up -d --build
```

| Serviço | URL |
|---|---|
| Portal do Cliente | http://localhost:3000 |
| Portal Administrativo | http://localhost:3001 |
| API Backend | http://localhost:8080 |
| Health Check | http://localhost:8080/actuator/health |

### Credenciais de Desenvolvimento

O Portal Administrativo possui um botão **"Login dev"** que autentica automaticamente sem precisar de senha — ideal para testes locais.

---

## ⚙️ Variáveis de Ambiente

Crie um arquivo `.env` na raiz com base no `.env.example`:

```env
# Banco de dados (padrão Docker já configurado)
POSTGRES_DB=cyclemotors
POSTGRES_USER=cyclemotors
POSTGRES_PASSWORD=cyclemotors123

# JWT (obrigatório — use uma string longa e aleatória)
JWT_SECRET=sua-chave-secreta-com-pelo-menos-64-caracteres-aqui

# E-mail (opcional — notificações de status da OS)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=seu@email.com
MAIL_PASSWORD=sua-senha-de-app
```

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Backend | Java 21, Spring Boot 3.3.4, Spring Security, Spring Data JPA |
| Banco | PostgreSQL 16, Flyway Migrations |
| Frontend | React 18, TypeScript 5, Vite, TailwindCSS |
| Auth | JWT (access + refresh), BCrypt |
| Infra | Docker, Docker Compose, Nginx |
| Integrações | API FIPE (motos), Feed RSS notícias, Spring Mail |
| Qualidade | Bean Validation, ControllerAdvice, Rate Limiting |

---

## 📡 Principais Endpoints da API

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/auth/login` | Login (retorna JWT) |
| `POST` | `/api/auth/refresh` | Renovar token |
| `GET` | `/api/ordens-servico` | Listar OS |
| `POST` | `/api/ordens-servico` | Criar OS |
| `PATCH` | `/api/ordens-servico/{id}/status` | Avançar status (pipeline) |
| `GET` | `/api/fipe/marcas` | Marcas de moto (proxy FIPE) |
| `GET` | `/api/anuncios` | Anúncios de motos consignadas |
| `GET` | `/api/dashboard/metricas` | Métricas do dashboard |
| `GET` | `/actuator/health` | Health check |

---

## 👨‍💻 Desenvolvido por

**Max Keller** — [maxkiller209@gmail.com](mailto:maxkiller209@gmail.com) · [LinkedIn](https://www.linkedin.com/in/max-keller-8a4040230/)

Projeto desenvolvido como portfólio de desenvolvimento full stack, demonstrando arquitetura limpa (padrão hexagonal), integração de APIs externas e desenvolvimento de produto do zero — do domínio ao deploy containerizado.
