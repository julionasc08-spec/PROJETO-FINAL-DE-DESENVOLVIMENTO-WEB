# Relatório de implementação do `script.js`

## Objetivo

Completar a interatividade do SENTA implementando a lógica em `script.js`, que atualmente está vazio (contém apenas uma quebra de linha). A página já carrega esse arquivo com `defer`, portanto a implementação deve usar JavaScript puro, sem frameworks ou dependências externas, e operar sobre o HTML existente.

## Contexto do repositório

- `index.html`: interface, IDs, classes, dados dos assentos, modais e elementos de áudio.
- `style.css`: apresentação visual, estados de assento, temas e classe `.oculta` (`display: none !important`).
- `audio/clique.mp3`, `audio/alerta.mp3`, `audio/confirmar.mp3`: efeitos sonoros locais já referenciados no HTML.
- `docs/DRI.md`: requisitos oficiais RF01–RF07; esclarece que a reserva é simulada, sem servidor, banco de dados ou armazenamento permanente.
- `README.md`: também descreve recursos adicionais que aparecem na interface.
- `docs/wireframe.png` e `docs/wireframe-inicio.png`: referências visuais do projeto.
- `img/` contém apenas `.gitkeep`; não presumir imagens disponíveis.

## Requisitos funcionais a implementar

### 1. Seleção de assentos — RF01 a RF07

- Localizar os botões `.assento` dentro de `#mapa-assentos`; cada um tem `data-assento` com identificador como `A1`.
- Os 40 assentos já estão declarados no HTML, em cinco fileiras A–E com oito assentos cada. Seis começam ocupados: A4, A5, B3, C6, D2 e D7. Não recriar o mapa nem alterar esses dados.
- Permitir alternar entre selecionado e disponível somente assentos que não tenham a classe `.ocupado`.
- Os ocupados têm `aria-disabled="true"`, mas não o atributo HTML `disabled`. O JavaScript deve bloquear a interação de forma explícita e apresentar orientação em `#painel-mensagens` (RF07), sem alterar o estado do assento.
- Manter a seleção em memória, sem `localStorage`, backend ou reserva persistente.
- Ao mudar seleção, atualizar de forma consistente:
  - classe do assento (`.selecionado` ou `.disponivel`), mantendo classes base necessárias;
  - `aria-pressed` (`true`/`false`) e `aria-label` com o identificador e o estado atualizado;
  - `#contador-selecionados`;
  - `#lista-assentos`, usando nós/texto seguros (não interpolar conteúdo do usuário em `innerHTML`);
  - estatísticas `#stat-total`, `#stat-livres`, `#stat-ocupados`, `#stat-selecionados`;
  - feedback apropriado em `#painel-mensagens`, com classes CSS `.mensagem-sucesso` e `.mensagem-alerta` quando fizer sentido.
- A quantidade total deve ser calculada a partir do mapa (40); ocupados iniciais são seis e livres iniciais 34. Selecionados não devem ser contados como ocupados.
- `#btn-limpar` deve remover todas as seleções, restaurar os estados/acessibilidade e atualizar contador, lista, estatísticas e mensagem. Não deve afetar os ocupados.

### 2. Confirmação simulada e comprovante — recursos indicados no HTML

- `#btn-confirmar` deve validar que há pelo menos um assento selecionado. Se não houver, mostrar mensagem acessível, tocar alerta se o som estiver ativado e não abrir comprovante.
- Havendo seleção, preencher `#comprovante-assentos`, `#comprovante-quantidade` e `#comprovante-codigo`, abrir `#modal-comprovante` e tocar `#som-confirmar` quando habilitado.
- A reserva é uma simulação de sessão: não implementar backend, login, pagamento ou persistência. Ao fechar com “Fechar / Nova Reserva” (`#btn-fechar-comprovante`), fechar modal e preparar nova reserva limpando a seleção conforme indica o rótulo.
- O código apresentado deve ser identificador simulado, legível e não prometer unicidade no servidor. Pode usar data/hora e aleatoriedade local.
- Implementar o botão `#btn-baixar-png`: desenhar o comprovante no canvas existente `#canvas-comprovante` (800×450), exportar com `toDataURL('image/png')` e iniciar download com nome amigável. O desenho deve incluir nome do evento, assentos, quantidade e código. Tratar falhas do canvas/download sem quebrar a página.

### 3. Temas — RF08 declarado no HTML/README

- Botões `.btn-tema[data-tema-opcao]` têm opções `light`, `luna` e `black`.
- Aplicar o tema no elemento raiz usando `data-theme`: `luna` e `black` correspondem aos seletores já existentes no CSS; para `light`, remover o atributo ou defini-lo de forma compatível com `:root`.
- Atualizar a classe `.ativo` no botão escolhido.
- Não gravar preferência de forma persistente, a menos que o escopo/documentação do projeto seja alterado; o DRI declara ausência de armazenamento permanente.

### 4. Menu de opções

- `#btn-menu-opcoes` alterna `.oculta` em `#menu-opcoes` e mantém `aria-expanded` sincronizado.
- Fechar ao clicar fora, ao pressionar Escape e ao escolher uma ação/tema. Cliques dentro do menu não devem fechá-lo antes da ação funcionar.
- Garantir que abrir/fechar seja utilizável por teclado e que foco não se perca de forma inesperada.

### 5. Som — RF11 declarado no HTML/README

- `#btn-toggle-som` alterna estado ligado/desligado; atualizar `aria-pressed`, texto em `#texto-som`, ícone em `#icone-som` e classe `.ativo`.
- Quando ligado, tocar os elementos locais `#som-clique`, `#som-alerta` e `#som-confirmar` nas ações correspondentes.
- Reiniciar `currentTime` antes de tocar para permitir efeitos consecutivos; tratar rejeição de `play()` (por política do navegador ou erro de arquivo) sem interromper a aplicação.
- Quando desligado, não tocar áudio. Não substituir os arquivos locais por bibliotecas ou URLs externas.

### 6. Modais “Como Usar” e “Sobre”

- Abrir `#modal-guia` com `#btn-abrir-guia` e fechar com `#btn-fechar-guia`.
- Abrir `#modal-sobre` com `#btn-abrir-sobre` e fechar com `#btn-fechar-sobre`.
- Também permitir fechar modal com Escape e clique no fundo do overlay, evitando fechar ao clicar dentro de `.modal-card`.
- Ao fechar, devolver foco ao controle que abriu o modal. Ao abrir, direcionar foco para o título ou primeiro controle útil. Evitar que vários modais fiquem abertos simultaneamente.
- Para acessibilidade, considerar contenção de foco enquanto modal estiver aberto; não remover `aria-modal`, `role="dialog"` e `aria-labelledby` existentes.

## IDs e seletores de referência

| Área | Elementos existentes |
|---|---|
| Mapa/estado | `#mapa-assentos`, `.assento`, `[data-assento]`, classes `.disponivel`, `.ocupado`, `.selecionado` |
| Resumo | `#contador-selecionados`, `#lista-assentos`, `#painel-mensagens` |
| Estatísticas | `#stat-total`, `#stat-livres`, `#stat-ocupados`, `#stat-selecionados` |
| Ações | `#btn-limpar`, `#btn-confirmar` |
| Menu/temas/som | `#btn-menu-opcoes`, `#menu-opcoes`, `.btn-tema[data-tema-opcao]`, `#btn-toggle-som`, `#icone-som`, `#texto-som` |
| Modais informativos | `#btn-abrir-guia`, `#modal-guia`, `#btn-fechar-guia`; `#btn-abrir-sobre`, `#modal-sobre`, `#btn-fechar-sobre` |
| Comprovante | `#modal-comprovante`, `#comprovante-assentos`, `#comprovante-quantidade`, `#comprovante-codigo`, `#canvas-comprovante`, `#btn-baixar-png`, `#btn-fechar-comprovante` |
| Áudio | `#som-clique`, `#som-alerta`, `#som-confirmar` |

O splash screen (`#splash-screen`) já é animado e removido visualmente por CSS; não precisa de lógica JavaScript.

## Organização e cuidados de implementação

- Escrever `script.js` formatado, com funções pequenas e nomes claros; evitar manter todo o código em uma única linha.
- Inicializar após DOM disponível. Como o `<script>` já usa `defer`, o DOM estará parseado ao executar.
- Centralizar referências DOM e estado em memória; validar existência de elementos antes de usá-los para evitar erros silenciosos se a marcação mudar.
- Usar delegação de eventos no mapa ou listeners nos botões existentes, sem criar duplicidade de handlers.
- Manter HTML, CSS e ativos locais existentes como contrato. Se um recurso não puder ser implementado só com o JS por falta de estrutura, documentar a dependência claramente em vez de inventar IDs ou alterar a interface sem necessidade.
- Não adicionar bibliotecas, dependências, chamadas de rede ou armazenamento persistente.

## Critérios de conclusão

Considerar o trabalho do `script.js` completo quando:

1. Os RF01–RF07 do DRI estiverem atendidos e os contadores começarem coerentes (40 total, 34 livres, 6 ocupados, 0 selecionados).
2. Selecionar, desmarcar, tentar clicar em ocupado e limpar mantiverem mapa, resumo, estatísticas, mensagens e atributos ARIA sincronizados.
3. Confirmar sem seleção for impedido; confirmar com seleção mostrar dados corretos, permitir baixar PNG e fechar para nova reserva.
4. Temas, menu, som, guia e sobre responderem aos controles existentes.
5. Modais e menu puderem ser usados por mouse e teclado e tiverem fechamento coerente.
6. Nenhuma funcionalidade depender de serviço externo, framework, backend ou armazenamento permanente.
7. A aplicação não apresentar erros no console durante os fluxos acima.

## Observação sobre escopo

Este relatório descreve o que o HTML, CSS, DRI e README atuais indicam. O DRI oficial lista apenas RF01–RF07; temas, confirmação/comprovante e som aparecem como requisitos adicionais no HTML e README (RF08–RF11). Caso a entrega seja avaliada estritamente pelo DRI, vale atualizar a documentação depois para refletir esses recursos implementados.
