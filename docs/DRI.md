# Documento de Requisitos Iniciais (DRI)
## SENTA — Sistema de Escolha, Navegação e Tratamento de Assentos

| Informação | Descrição |
|---|---|
| **Projeto** | SENTA |
| **Nome completo** | Sistema de Escolha, Navegação e Tratamento de Assentos |
| **Contexto** | Seleção e reserva simulada de lugares em eventos acadêmicos |
| **Instituição** | Instituto Federal do Ceará — IFCE |
| **Campus** | Maranguape |
| **Disciplina** | Desenvolvimento Web I |
| **Professor** | Thomaz Maia |
| **Data de criação** | 05/12/2026 |
| **Última atualização** | 05/12/2026 |
| **Versão** | 1.0 — Inicial |

---

## 1. Identificação da equipe

| Integrante | Usuário do GitHub | Responsabilidade principal |
|---|---|---|
| Júlio César | [@julionasc08-spec](https://github.com/julionasc08-spec) | Administração do repositório, planejamento, documentação, JavaScript e integração. |
| Kalleo Coelho | [@kalleocoelho05-png](https://github.com/kalleocoelho05-png) | Wireframe, estrutura HTML, estilização CSS e funcionalidades complementares. |

As responsabilidades representam a divisão inicial de atividades registrada no planejamento do projeto. Ambos os integrantes deverão participar da revisão, dos testes, das correções e da validação da aplicação.

O repositório será administrado por Júlio César, com Kalleo Coelho adicionado como colaborador. Cada integrante deverá utilizar sua própria conta do GitHub para registrar suas contribuições.

## 2. Descrição da aplicação

O **SENTA (Sistema de Escolha, Navegação e Tratamento de Assentos)** é uma aplicação web desenvolvida com a finalidade de simular a seleção e a reserva de lugares em eventos acadêmicos. O sistema tem como contexto de utilização congressos, seminários, simpósios, palestras, apresentações científicas e outros eventos educacionais que necessitem de organização dos assentos dos participantes.

A aplicação permitirá que o usuário visualize um mapa de lugares, identifique quais estão disponíveis ou ocupados e selecione os assentos desejados por meio de interações na página. Também deverá apresentar informações relacionadas à seleção, como a quantidade de lugares escolhidos e a identificação dos assentos selecionados.

O público-alvo compreende estudantes, professores, pesquisadores, organizadores de eventos e demais participantes de atividades acadêmicas.

O sistema terá finalidade exclusivamente acadêmica e funcionará como uma simulação no navegador. Não serão implementados pagamentos, autenticação, reservas reais, bancos de dados, servidores ou armazenamento permanente.

## 3. Requisitos funcionais

Os requisitos funcionais descrevem os comportamentos que a aplicação deverá apresentar ao usuário.

| ID | Descrição |
|---|---|
| **RF01** | A aplicação deverá apresentar um mapa de lugares identificados individualmente. |
| **RF02** | A aplicação deverá permitir selecionar e desmarcar lugares disponíveis por meio de cliques. |
| **RF03** | A aplicação deverá impedir a seleção de lugares previamente ocupados. |
| **RF04** | A aplicação deverá exibir a quantidade total de lugares selecionados pelo usuário, atualizando o valor conforme as alterações na seleção. |
| **RF05** | A aplicação deverá apresentar um resumo contendo a identificação dos lugares selecionados pelo usuário. |
| **RF06** | A aplicação deverá permitir limpar a seleção, retornando os lugares selecionados ao estado disponível. |
| **RF07** | A aplicação deverá apresentar uma mensagem de orientação ao usuário quando ele tentar selecionar um lugar ocupado. |

### Observações sobre os requisitos

- RF01, RF02 e RF03 são requisitos obrigatórios definidos no enunciado do trabalho.
- RF04, RF05, RF06 e RF07 são funcionalidades adicionais propostas pela equipe.
- Os requisitos adicionais deverão ser implementados e verificados durante o desenvolvimento.
- RF02, RF03, RF04, RF05, RF06 e RF07 envolvem comportamentos que deverão ser tratados com JavaScript.

## 4. Requisitos técnicos

Os requisitos técnicos estabelecem as condições que deverão ser respeitadas durante a implementação.

| ID | Tecnologia | Descrição |
|---|---|---|
| **RT01** | HTML5 | Utilizar tags semânticas para estruturar e organizar a página. |
| **RT02** | CSS3 | Utilizar Flexbox na construção e organização do mapa de lugares. |
| **RT03** | JavaScript | Implementar a lógica de funcionamento e interatividade da aplicação. |
| **RT04** | Organização | Manter os arquivos HTML, CSS e JavaScript separados e organizados. |
| **RT05** | Compatibilidade | Desenvolver uma aplicação executada diretamente no navegador. |
| **RT06** | Tecnologias | Utilizar HTML, CSS e JavaScript puros, sem frameworks ou bibliotecas externas de CSS ou JavaScript. |
| **RT07** | Versionamento | Utilizar Git e GitHub para registrar a evolução do projeto e as contribuições dos integrantes. |

A implementação deverá priorizar código organizado, indentação adequada e nomes significativos para variáveis, funções, classes e identificadores.

## 5. Decisões iniciais da equipe

As decisões abaixo registram o direcionamento inicial do projeto. Os pontos ainda não definidos deverão ser discutidos e documentados conforme o desenvolvimento avançar.

| Questão | Decisão inicial |
|---|---|
| Qual será o contexto da aplicação? | Eventos acadêmicos, como congressos, seminários e palestras. |
| Quantos lugares haverá no mapa? | A definir pela equipe. |
| Como os lugares serão identificados? | Cada assento deverá possuir uma identificação individual. O padrão de identificação será definido posteriormente. |
| Como os lugares serão organizados? | A disposição das fileiras e colunas será definida durante a elaboração do wireframe. |
| Quais estados os lugares poderão apresentar? | Disponível, ocupado e selecionado. |
| Como o usuário identificará os estados dos lugares? | Por meio de diferenciação visual na interface. Cores, símbolos e legenda serão definidos no wireframe e na implementação CSS. |
| Como serão definidos os lugares ocupados? | A definir durante o planejamento da implementação. |
| Quais informações serão apresentadas na página? | Mapa de assentos, identificação dos lugares, quantidade selecionada e resumo dos assentos escolhidos. |
| Como o usuário poderá desfazer sua seleção? | Clicando novamente em um lugar selecionado ou utilizando a opção de limpar a seleção. |
| Haverá armazenamento permanente? | Não. A aplicação será uma simulação executada no navegador. |
| Quais tecnologias serão utilizadas? | HTML5, CSS3 e JavaScript puros. |
| Onde o projeto será disponibilizado? | Repositório público no GitHub e publicação pelo GitHub Pages. |

### 5.1. Identidade visual

A identidade visual inicial do SENTA utilizará uma paleta baseada em tons de verde, associada à organização, ao ambiente acadêmico e à proposta institucional do projeto.

A interface deverá priorizar:

- Organização e clareza das informações;
- Identificação visual dos estados dos assentos;
- Facilidade de interação com o mapa;
- Disposição intuitiva dos elementos;
- Consistência visual entre as diferentes áreas da aplicação.

A definição final das cores, tipografia, dimensões e disposição dos elementos será registrada no wireframe e posteriormente aplicada no CSS.

## 6. Histórico de alterações

| Data | Alteração realizada | Motivo |
|---|---|---|
| 05/12/2026 | Criação da primeira versão do DRI. | Registrar a proposta inicial, os requisitos e as decisões do projeto SENTA. |

Alterações relevantes nos requisitos e nas decisões da equipe deverão ser registradas nesta seção, acompanhadas de seus respectivos motivos.

---

**Instituto Federal do Ceará — IFCE**  
Campus Maranguape

**Desenvolvimento Web I · 2026**

Projeto desenvolvido por Júlio César e Kalleo Coelho.
