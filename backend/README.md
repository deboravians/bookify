# Bookify 📚 - Backend

API REST do **Bookify**, sistema de gerenciamento de biblioteca desenvolvido
para a disciplina de Desenvolvimento de Software para Web 2.

A aplicação tem como objetivo apoiar o bibliotecário no gerenciamento do
acervo, dos leitores e da circulação de livros, centralizando as operações
e o histórico de empréstimos e devoluções.

## Tecnologias

- Node.js e TypeScript
- Express
- MongoDB com Mongoose

O frontend utiliza React e TypeScript e fica na pasta `frontend/`.

## Como executar

### Requisitos

- Node.js 22 ou superior e npm
- MongoDB local em execução ou uma instância no MongoDB Atlas

### Instalação e configuração

Na raiz do projeto:

```sh
cd backend
npm ci
```

Crie `.env` e ajuste as variáveis:

```dotenv
NODE_ENV=
MONGODB_URI=

ADMIN_USERNAME=
ADMIN_PASSWORD=
JWT_SECRET=
JWT_EXPIRES_IN=
```

Com o MongoDB disponível, inicie a API:

```sh
npm run dev
```

### Verificar a API

Acesse `GET http://localhost:5000/health`:

```json
{ "status": "ok" }
```

Essa rota indica que o servidor HTTP está respondendo;

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Desenvolvimento com reinício automático |
| `npm run typecheck` | Verificação de tipos sem gerar arquivos |
| `npm run build` | Verificação de tipos e compilação para `dist/` |
| `npm start` | Execução da aplicação compilada |

Para executar a versão compilada:

```sh
npm run build
npm start
```

## Povoação com dados fictícios

Na pasta `backend/`, use:

```sh
npm run seed:preview
npm run seed
```

O primeiro comando valida os dados e mostra o resumo sem conectar ao MongoDB.
O segundo utiliza `MONGODB_URI` do `.env` (ou o banco local `bookify`)
e insere os registros. Execute a população inicial com a API parada.

| Entidade | Quantidade / situações |
| --- | --- |
| Alunos | 30: 24 ativos e 6 inativos |
| Professores | 30: 24 ativos e 6 inativos |
| Classificações | 20, com códigos de DEMO-001 a DEMO-020 |
| Livros | 30: 20 emprestados, 4 disponíveis, 3 inativos e 3 extraviados |
| Empréstimos em andamento | 20: alunos e professores ativos, com casos em dia, atrasados e com prazo estendido |
| Devoluções | 20: antes, no dia e depois do prazo previsto |
| Extravios | 3, associados aos livros extraviados |

As datas são relativas ao dia da primeira execução, no fuso de Fortaleza.
Para definir a data de referência de um lote novo:

```sh
npm run seed -- --date=2026-11-30
```

Não é aceita data futura. Uma nova data não reinicia nem substitui um lote existente.