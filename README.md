# Gymcana

Aplicação fitness multifuncional desenvolvida para reunir treinamento, nutrição e acompanhamento de progresso em uma única plataforma.

O **Gymcana** é um projeto pessoal e de portfólio que busca oferecer uma experiência moderna, organizada e intuitiva para o gerenciamento da rotina fitness, com foco em usabilidade e adaptação a dispositivos móveis.

Atualmente, o projeto está em desenvolvimento e conta com uma implementação inicial do frontend. A integração com backend está prevista para etapas futuras.

## Funcionalidades

### Treinamento
- Criação, edição e gerenciamento de rotinas de treino.
- Biblioteca de exercícios.
- Registro de séries, repetições e cargas.
- Modo de execução de treino.
- Histórico de sessões realizadas.
- Acompanhamento do desempenho nos exercícios.

### Nutrição
- Acompanhamento de ingestão calórica.
- Organização de refeições.
- Biblioteca de alimentos.
- Cadastro e gerenciamento de alimentos.
- Cálculos nutricionais.

### Progresso
- Histórico de treinos realizados.
- Histórico individual de exercícios.
- Visualização do desempenho ao longo do tempo.
- Acompanhamento da evolução nos treinamentos.

> As funcionalidades estão em desenvolvimento e podem sofrer alterações durante a evolução do projeto.

## Tecnologias

O projeto utiliza as seguintes tecnologias:

| Tecnologia | Utilização |
|---|---|
| React | Construção da interface |
| TypeScript | Tipagem estática |
| Vite | Ambiente de desenvolvimento e build |
| React Router | Navegação entre páginas |
| CSS Modules | Estilização modular |
| Recharts | Visualização de dados e gráficos |
| Lucide React | Biblioteca de ícones |
| localStorage | Persistência local de dados |

## Estrutura do projeto

A aplicação utiliza uma organização modular, separando as funcionalidades por domínio.

```text
src/
├── app/
│   ├── layouts/
│   └── router/
│
├── components/
│   ├── navigation/
│   └── ui/
│
├── modules/
│   ├── home/
│   ├── nutrition/
│   │   ├── data/
│   │   └── pages/
│   │
│   ├── progress/
│   │   └── pages/
│   │
│   └── training/
│       ├── data/
│       └── pages/
│
├── styles/
│
└── main.tsx
```

- **app:** configuração geral da aplicação, layouts e rotas.
- **components:** componentes reutilizáveis da interface.
- **modules:** funcionalidades organizadas por domínio.
- **styles:** estilos globais e variáveis da aplicação.

## Pré-requisitos

Antes de começar, você precisará ter instalado:

- [Node.js](https://nodejs.org/) (versão 22.12 ou superior).
- npm (incluído na instalação do Node.js).
- Git.

Para verificar as instalações:

```bash
node -v
npm -v
git --version
```

## Instalação e execução

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
```

### 2. Acessar a pasta do projeto

```bash
cd gymcana-frontend
```

### 3. Instalar as dependências

```bash
npm ci
```

O comando utiliza o `package-lock.json` para instalar as versões de dependências registradas no projeto, proporcionando uma instalação reproduzível.

### 4. Iniciar o ambiente de desenvolvimento

```bash
npm run dev
```

Após iniciar, o Vite disponibilizará um endereço local, normalmente:

```text
http://localhost:5173
```

Acesse o endereço no navegador para visualizar a aplicação.

## Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run build` | Verifica os tipos TypeScript e gera a versão de produção. |
| `npm run lint` | Executa a análise estática do código com ESLint. |
| `npm run preview` | Executa uma prévia local da versão de produção. |

## Persistência de dados

Atualmente, o projeto utiliza `localStorage` para armazenar informações diretamente no navegador.

Isso permite manter dados entre sessões sem a necessidade de um servidor ou banco de dados.

Como consequência, os dados ficam associados ao navegador e dispositivo utilizados, não existindo sincronização entre diferentes dispositivos.

## Próximas etapas

O desenvolvimento do Gymcana prevê a expansão das funcionalidades existentes e a implementação de uma estrutura backend.

Entre os objetivos futuros estão:

- Implementação de backend com Java 21 e Spring Boot.
- Integração com banco de dados MySQL.
- Autenticação e gerenciamento de usuários.
- Persistência centralizada e sincronização de dados.
- Expansão dos recursos de treinamento, nutrição e acompanhamento de progresso.

## Status do projeto

<text>Em desenvolvimento.</text>

O Gymcana está sendo desenvolvido gradualmente, com prioridade para a construção e organização do frontend antes da integração com o backend.