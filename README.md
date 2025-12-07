# 🎴 PokePlanner TCG

Aplicação web para gerenciamento de coleção de cartas Pokémon TCG.

## 📋 Funcionalidades

- 🔐 **Autenticação**: Login, Cadastro e Recuperação de Senha com JWT
- 🔍 **Busca de Cartas**: Pesquisa na API TCGdex com cartas em português
- 📦 **Coleção**: Marque cartas como "Tenho" ou "Quero" (Lista de Desejos)
- 👥 **Times**: Crie e gerencie times de cartas
- 📖 **Fichário**: Planeje seu fichário físico com layouts 2x2, 3x3 ou 4x4

## 🛠️ Tecnologias

### Frontend
- **Next.js 16** (React)
- **Axios** (Requisições HTTP)
- **Yup** (Validação de formulários)
- **Lucide React** (Ícones)

### Backend
- **Node.js** com **Express.js**
- **Prisma ORM** (Banco de dados)
- **PostgreSQL** (Banco de dados relacional)
- **JWT** (Autenticação)
- **Bcrypt** (Hash de senhas)

## 📁 Estrutura do Projeto

```
pokePlanner-1/
├── client/                 # Frontend Next.js
│   ├── components/         # Componentes React
│   │   ├── Layout.js       # Layout principal com navbar
│   │   ├── Window.js       # Componente de janela estilizada
│   │   ├── Toast.js        # Notificações toast
│   │   ├── ThemeContext.js # Contexto de tema (claro/escuro)
│   │   └── ConfirmModal.js # Modal de confirmação
│   ├── pages/              # Páginas da aplicação
│   │   ├── index.js        # Busca de cartas
│   │   ├── login.js        # Login
│   │   ├── register.js     # Cadastro
│   │   ├── forgot-password.js # Recuperar senha
│   │   ├── collection.js   # Coleção do usuário
│   │   ├── sets.js         # Navegar por coleções
│   │   ├── teams.js        # Gerenciar times
│   │   └── binder.js       # Planejar fichário
│   ├── services/
│   │   └── api.js          # Serviços de API centralizados
│   └── styles/
│       └── globals.css     # Estilos globais
│
└── server/                 # Backend Express
    ├── prisma/
    │   └── schema.prisma   # Schema do banco de dados
    └── src/
        ├── app.js          # Entrada da aplicação
        ├── controllers/    # Controladores
        │   ├── authController.js
        │   ├── collectionController.js
        │   ├── teamController.js
        │   └── binderController.js
        ├── routes/         # Rotas da API
        ├── middlewares/    # Middlewares (autenticação)
        └── utils/          # Utilitários (Prisma client)
```

## 🗃️ Estrutura do Banco de Dados

```
┌─────────────────────┐
│       User          │
├─────────────────────┤
│ id (PK)             │
│ username            │
│ email (UNIQUE)      │
│ password (hash)     │
│ resetToken          │
│ resetTokenExpiry    │
│ createdAt           │
└─────────────────────┘
         │
         │ 1:N
         ▼
┌─────────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│    Collection       │    │       Team          │    │      Binder         │
├─────────────────────┤    ├─────────────────────┤    ├─────────────────────┤
│ id (PK)             │    │ id (PK)             │    │ id (PK)             │
│ userId (FK)         │    │ userId (FK)         │    │ userId (FK)         │
│ cardId              │    │ name                │    │ name                │
│ cardName            │    │ cards (JSON)        │    │ layout (2x2/3x3/4x4)│
│ cardImage           │    │ createdAt           │    │ pages (JSON)        │
│ setName             │    │ updatedAt           │    │ createdAt           │
│ owned (boolean)     │    └─────────────────────┘    │ updatedAt           │
│ quantity            │                               └─────────────────────┘
│ createdAt           │
│ updatedAt           │
│ UNIQUE(userId+cardId)│
└─────────────────────┘
```

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+
- PostgreSQL instalado e rodando
- Git

### 1. Clonar e Instalar

```bash
# Clonar repositório
git clone <url-do-repositorio>
cd pokePlanner-1

# Instalar dependências do servidor
cd server
npm install

# Instalar dependências do cliente
cd ../client
npm install
```

### 2. Configurar Banco de Dados

Crie um arquivo `.env` em `server/`:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/pokeplanner"
JWT_SECRET="sua_chave_secreta_aqui"
PORT=5000
```

### 3. Migrar Banco de Dados

```bash
cd server
npx prisma db push
npx prisma generate
```

### 4. Executar

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

### 5. Acessar

Abra http://localhost:3000 no navegador.

## 📡 Endpoints da API

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /auth/register | Cadastrar usuário |
| POST | /auth/login | Login |
| POST | /auth/forgot-password | Solicitar reset de senha |
| POST | /auth/reset-password | Resetar senha |

### Coleção (Requer autenticação)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /collection | Listar cartas |
| POST | /collection | Adicionar carta |
| PUT | /collection/:id | Atualizar carta |
| DELETE | /collection/:id | Remover carta |

### Times (Requer autenticação)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /teams | Listar times |
| POST | /teams | Criar time |
| PUT | /teams/:id | Atualizar time |
| DELETE | /teams/:id | Deletar time |

### Fichários (Requer autenticação)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /binders | Listar fichários |
| POST | /binders | Criar fichário |
| PUT | /binders/:id | Atualizar fichário |
| DELETE | /binders/:id | Deletar fichário |

## 👥 Autores

- Hellen Napoleão

## 📄 Licença

Este projeto é para fins acadêmicos.