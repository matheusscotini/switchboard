# FlagForge

FlagForge é uma aplicação web que simula uma **plataforma de
gerenciamento de Feature Flags**, inspirada em ferramentas como
**LaunchDarkly, Statsig e Split**.

O sistema permite criar, configurar e testar regras de entrega de
funcionalidades de forma controlada, simulando como plataformas modernas
de **feature delivery** funcionam.

------------------------------------------------------------------------

# Tecnologias utilizadas

  Tecnologia     Uso
  -------------- ----------------------------------
  Next.js 14     Framework principal
  React          Construção da interface
  TypeScript     Tipagem e segurança
  TailwindCSS    Estilização
  Context API    Gerenciamento de estado
  localStorage   Persistência de dados no cliente

------------------------------------------------------------------------

# Como executar o projeto

## 1. Clonar o repositório

git clone https://github.com/seu-usuario/switchboard.git

## 2. Entrar na pasta do projeto

cd switchboard

## 3. Instalar dependências

npm install

## 4. Rodar a aplicação

npm run dev

## 5. Abrir no navegador

http://localhost:3000

------------------------------------------------------------------------

# Funcionalidades

## Feature Flag Registry

Página que lista todas as flags disponíveis.

Permite:

-   visualizar flags
-   buscar por nome
-   filtrar por ambiente
-   ativar/desativar flags
-   acessar detalhes da flag

Rota: /flags

------------------------------------------------------------------------

## Criação de Feature Flags

Usuários podem criar novas flags através de um drawer.

Campos disponíveis:

-   name
-   key
-   description
-   owner
-   type
-   environment

Tipos suportados:

-   boolean → flag simples ON/OFF
-   variant → rollout com múltiplas variantes
-   json → payload customizado

------------------------------------------------------------------------

## Página de detalhes da flag

Rota: /flags/\[id\]

Contém três abas:

### Overview

Exibe:

-   key
-   tipo
-   owner
-   status
-   métricas da flag

Inclui também:

-   gráfico de volume de avaliações
-   taxa de entrega
-   taxa de erro
-   rollbacks recentes

------------------------------------------------------------------------

### Targeting

Permite visualizar e editar a regra de entrega da flag.

Exemplo de regra:

IF country = BR AND plan = PRO THEN deliver flag

O editor permite:

-   alterar operador lógico (AND / OR)
-   adicionar ou remover condições
-   configurar rollout de variantes

------------------------------------------------------------------------

### Audit Log

Exibe histórico simplificado de eventos da flag:

-   criação
-   alterações de targeting
-   mudança de status

------------------------------------------------------------------------

## Flag Simulator

Workspace para simular decisões da flag com base em atributos de
usuário.

Rota: /simulator

Atributos disponíveis:

-   userId
-   country
-   plan

O sistema executa a regra da flag e retorna:

-   variante entregue
-   regra correspondente
-   motivo da decisão
-   payload da avaliação

------------------------------------------------------------------------

# Regra de negócio (Rule Engine)

Cada flag possui uma ou mais regras de targeting.

Uma regra é composta por:

ConditionGroup ├ operator (AND \| OR) └ conditions

Exemplo:

{ operator: "AND", conditions: \[ { field: "country", operator:
"equals", value: "BR" }, { field: "plan", operator: "equals", value:
"PRO" } \] }

Fluxo de decisão:

User attributes ↓ Rule evaluation ↓ Match targeting rule ↓ Apply rollout
distribution ↓ Return variant decision

Se nenhuma regra corresponder, a flag retorna OFF.

------------------------------------------------------------------------

# Persistência

O estado da aplicação é armazenado em:

localStorage

Isso permite persistir:

-   flags criadas
-   regras editadas
-   status das flags

Mesmo após recarregar a página.

------------------------------------------------------------------------

# Métricas simuladas

Cada flag possui métricas mockadas para simular um ambiente de produção.

Incluem:

-   total evaluations
-   delivery rate
-   evaluation errors
-   safety rollbacks
-   gráfico de volume diário

------------------------------------------------------------------------

# Objetivo do projeto

Demonstrar conhecimentos em:

-   arquitetura frontend modular
-   modelagem de regras de negócio
-   design de sistemas de feature delivery
-   gerenciamento de estado complexo
-   construção de interfaces SaaS

------------------------------------------------------------------------

# Licença

MIT
