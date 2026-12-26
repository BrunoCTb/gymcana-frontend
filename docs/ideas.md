# Gymcana — Banco de ideias

## 1. Compensador de alimentos
**Status:** Ideia / Planejamento

**Objetivo:** Sugerir alimentos compatíveis quando o alimento original não estiver disponível.

**Critérios:**
- Compatibilidade culinária e de sabor.
- Semelhança nutricional.
- Quantidade equivalente.
- Possibilidade de complementar macros.

**Possível expansão:** Recomendações inteligentes com IA.

---

## 2. Prévia e confirmação alimentar
**Status:** Ideia / Planejamento

**Objetivo:** Permitir montar refeições livremente antes de registrá-las definitivamente.

**Comportamento:**
- Adicionar, remover e alterar alimentos na prévia.
- Atualizar calorias e macros em tempo real.
- Confirmar a refeição para salvar no histórico.
- Permitir correções explícitas de registros confirmados.

---

## 3. Exercícios compatíveis e adaptações
**Status:** Ideia / Planejamento

**Objetivo:** Sugerir alternativas para exercícios quando não houver acesso ao equipamento ou ambiente habitual.

**Critérios:**
- Músculos trabalhados.
- Padrão de movimento.
- Equipamentos disponíveis.
- Dificuldade e progressão.
- Adaptação de resistência e carga.

**Categorias iniciais:**
- Musculação.
- Calistenia.
- Peso corporal.
- Elásticos.
- Funcional.

**Possível expansão:** Recomendações inteligentes com IA.

---

## 4. Conversor de peso para unidade (e medidas caseiras)
**Status:** Ideia / Planejamento

**Objetivo:** Converter automaticamente alimentos cadastrados por peso (ex.: 100 g) para unidades ou porções práticas (ex.: 1 pão francês de 50 g ou 1 pão sem miolo de 30 g), recalculando calorias e macros na hora.

**Critérios:**
- Cadastro de peso médio por unidade e variações de preparo (ex.: inteiro vs. sem miolo).
- Conversão bidirecional rápida entre gramas/ml e unidades na montagem da refeição.
- Recálculo proporcional automático de calorias, carboidratos, proteínas, gorduras, fibras e sódio.
- Suporte a ajustes manuais quando a unidade real na balança fugir do peso padrão (ex.: pão de 60 g).

**Possível expansão:** Ajuste automático da média de peso por unidade com base nas pesagens registradas pelo usuário.

---

## 5. Registro automático e edição manual de data e hora (datetime)
**Status:** Ideia / Planejamento

**Objetivo:** Preencher automaticamente a data e a hora exatas no momento em que o alimento é registrado, permitindo que o usuário edite esse valor manualmente quando esquecer de lançar na hora.

**Critérios:**
- Preenchimento automático do `datetime` usando a data e a hora atuais do dispositivo no fuso horário local.
- Opção simples para editar data e hora antes de salvar ou em registros já lançados.
- Alocação automática do registro no dia e na refeição correspondentes quando a data ou a hora for alterada.
- Validação para evitar datas inválidas ou registros acidentais no futuro.

**Possível expansão:** Sugestão automática da refeição (ex.: café da manhã, almoço, jantar) com base no horário informado e nos padrões de rotina do usuário.

---

## 6. Meta vigente e horário de consumo no histórico de dieta

**Status:** Ideia / Planejamento  

**Objetivo:**  
Exibir no histórico de dieta a meta calórica e de macros que estava ativa naquele dia ou período — permitindo ver se foi batida e o percentual de progresso — usando o horário real em que a refeição foi consumida (em vez do horário de cadastro).  

**Critérios:**
- Salvar um retrato (*snapshot*) ou vigência da meta por data/período, evitando que mudanças futuras alterem o resultado de dias antigos.
- Exibir no histórico o comparativo entre consumido vs. meta vigente (saldo restante/excedente e progresso em calorias e macros).
- Consolidar o dia e ordenar as refeições pelo horário de consumo (`consumedAt`), alinhado à regra de data/hora automática com edição manual (Ideia 5).
- Indicar visualmente se o registro ainda usa horário padrão de criação ou se depende da conclusão da Ideia 5.

**Possível expansão:**  
Resumo semanal/mensal mostrando a taxa de aderência (quantos dias bateram a meta de calorias e proteína dentro da faixa definida).

---

## 7. Reestruturação do histórico de dieta

**Status:** Ideia / Planejamento  

**Objetivo:**  
Reorganizar a visualização do histórico de dieta para facilitar a leitura dos registros, avaliando na implementação se faz mais sentido ajustar o layout atual ou criar uma página dedicada.  

**Critérios:**
- Revisar o layout e a hierarquia visual do histórico atual.
- Definir entre evoluir a tela existente ou separar o histórico em uma página própria.
- Prever espaço para os comparativos de meta e horários de consumo (Ideia 6).

**Possível expansão:**  
Filtros por período ou visualização resumida por semana/mês conforme a estrutura escolhida.
