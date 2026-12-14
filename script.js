/* ==========================================================================
   SENTA — Sistema de Escolha, Navegação e Tratamento de Assentos
   Interatividade da aplicação em JavaScript puro (sem frameworks).

   Requisitos atendidos:
   - RF01 a RF07: mapa, seleção, bloqueio de ocupados, contador, resumo,
     limpeza da seleção e mensagens de orientação.
   - RF08: temas Claro, Luna e Black (sem persistência).
   - RF09/RF10: confirmação simulada e comprovante em PNG via Canvas.
   - RF11: efeitos sonoros locais com controle de ativação.
   ========================================================================== */

(() => {
  'use strict';

  const NOME_EVENTO = 'Simpósio de Desenvolvimento Web I · IFCE Campus Maranguape';
  const TEMAS_VALIDOS = ['light', 'luna', 'black'];
  const MENSAGEM_INICIAL = 'Selecione um ou mais assentos disponíveis no mapa.';

  const estado = {
    assentos: [],
    selecionados: new Set(),
    somAtivado: true,
    reservaAtual: null,
    modalAberto: null,
    origemModal: null,
    iniciado: false
  };

  const dom = {};

  /* ======================================================================
     1. REFERÊNCIAS DO DOM
     ====================================================================== */

  function porId(id) {
    return document.getElementById(id);
  }

  function cachearElementos() {
    dom.mapa = porId('mapa-assentos');
    dom.contador = porId('contador-selecionados');
    dom.lista = porId('lista-assentos');
    dom.painelMensagens = porId('painel-mensagens');

    dom.statTotal = porId('stat-total');
    dom.statLivres = porId('stat-livres');
    dom.statOcupados = porId('stat-ocupados');
    dom.statSelecionados = porId('stat-selecionados');

    dom.btnLimpar = porId('btn-limpar');
    dom.btnConfirmar = porId('btn-confirmar');

    dom.btnMenu = porId('btn-menu-opcoes');
    dom.menu = porId('menu-opcoes');
    dom.botoesTema = Array.from(document.querySelectorAll('.btn-tema[data-tema-opcao]'));
    dom.btnToggleSom = porId('btn-toggle-som');
    dom.iconeSom = porId('icone-som');
    dom.textoSom = porId('texto-som');

    dom.btnAbrirGuia = porId('btn-abrir-guia');
    dom.modalGuia = porId('modal-guia');
    dom.btnFecharGuia = porId('btn-fechar-guia');

    dom.btnAbrirSobre = porId('btn-abrir-sobre');
    dom.modalSobre = porId('modal-sobre');
    dom.btnFecharSobre = porId('btn-fechar-sobre');

    dom.modalComprovante = porId('modal-comprovante');
    dom.comprovanteAssentos = porId('comprovante-assentos');
    dom.comprovanteQuantidade = porId('comprovante-quantidade');
    dom.comprovanteCodigo = porId('comprovante-codigo');
    dom.canvasComprovante = porId('canvas-comprovante');
    dom.btnBaixarPng = porId('btn-baixar-png');
    dom.btnFecharComprovante = porId('btn-fechar-comprovante');

    dom.audioClique = porId('som-clique');
    dom.audioAlerta = porId('som-alerta');
    dom.audioConfirmar = porId('som-confirmar');

    dom.modais = Array.from(document.querySelectorAll('.modal-overlay'));
  }

  /* ======================================================================
     2. UTILITÁRIOS GERAIS
     ====================================================================== */

  function definirTexto(elemento, texto) {
    if (elemento) {
      elemento.textContent = texto;
    }
  }

  function formatarContagem(quantidade, singular, plural) {
    return `${quantidade} ${quantidade === 1 ? singular : plural}`;
  }

  function compararAssentos(a, b) {
    return a.localeCompare(b, 'pt-BR', { numeric: true, sensitivity: 'base' });
  }

  function obterSelecionadosOrdenados() {
    return Array.from(estado.selecionados).sort(compararAssentos);
  }

  function mostrarMensagem(texto, tipo = 'neutra') {
    if (!dom.painelMensagens) {
      return;
    }

    dom.painelMensagens.classList.remove('mensagem-sucesso', 'mensagem-alerta');

    if (tipo === 'sucesso') {
      dom.painelMensagens.classList.add('mensagem-sucesso');
    } else if (tipo === 'alerta') {
      dom.painelMensagens.classList.add('mensagem-alerta');
    }

    dom.painelMensagens.textContent = texto;
  }

  function tocarSom(audio) {
    if (!estado.somAtivado || !audio || typeof audio.play !== 'function') {
      return;
    }

    try {
      audio.currentTime = 0;
      const reproducao = audio.play();

      if (reproducao && typeof reproducao.catch === 'function') {
        reproducao.catch(() => {
          /* Autoplay bloqueado ou arquivo indisponível: não interrompe a app. */
        });
      }
    } catch (erro) {
      /* Falha de áudio é silenciosa para preservar o restante da interação. */
    }
  }

  /* ======================================================================
     3. SELEÇÃO DE ASSENTOS (RF01 a RF07)
     ====================================================================== */

  function atualizarAssento(assento, selecionado) {
    const identificador = assento.dataset.assento;

    assento.classList.toggle('selecionado', selecionado);
    assento.classList.toggle('disponivel', !selecionado);
    assento.setAttribute('aria-pressed', selecionado ? 'true' : 'false');
    assento.setAttribute('aria-label', `Assento ${identificador} - ${selecionado ? 'Selecionado' : 'Disponível'}`);
  }

  function assentoEstaBloqueado(assento) {
    return assento.classList.contains('ocupado') || assento.getAttribute('aria-disabled') === 'true';
  }

  function alternarSelecao(assento) {
    const identificador = assento.dataset.assento;
    const jaSelecionado = estado.selecionados.has(identificador);

    if (jaSelecionado) {
      estado.selecionados.delete(identificador);
      atualizarAssento(assento, false);
      tocarSom(dom.audioClique);
      atualizarResumo();

      const total = estado.selecionados.size;
      mostrarMensagem(
        `Assento ${identificador} desmarcado. Total: ${formatarContagem(total, 'assento selecionado', 'assentos selecionados')}.`,
        'neutra'
      );
      return;
    }

    estado.selecionados.add(identificador);
    atualizarAssento(assento, true);
    tocarSom(dom.audioClique);
    atualizarResumo();

    const total = estado.selecionados.size;
    mostrarMensagem(
      `Assento ${identificador} selecionado. Total: ${formatarContagem(total, 'assento selecionado', 'assentos selecionados')}.`,
      'sucesso'
    );
  }

  function tratarCliqueAssento(evento) {
    const alvo = evento.target instanceof Element
      ? evento.target.closest('.assento')
      : null;

    if (!alvo || !dom.mapa || !dom.mapa.contains(alvo)) {
      return;
    }

    const identificador = alvo.dataset.assento;

    if (!identificador) {
      return;
    }

    if (assentoEstaBloqueado(alvo)) {
      mostrarMensagem(
        `O assento ${identificador} está ocupado e não pode ser selecionado. Escolha um assento disponível.`,
        'alerta'
      );
      tocarSom(dom.audioAlerta);
      return;
    }

    alternarSelecao(alvo);
  }

  function limparSelecao(opcoes = {}) {
    const {
      tocarClique = true,
      mensagem = '',
      tipo = 'neutra'
    } = opcoes;

    const tinhaSelecao = estado.selecionados.size > 0;
    estado.selecionados.clear();

    estado.assentos.forEach((assento) => {
      if (assentoEstaBloqueado(assento)) {
        return;
      }
      atualizarAssento(assento, false);
    });

    atualizarResumo();

    if (tocarClique && tinhaSelecao) {
      tocarSom(dom.audioClique);
    }

    if (mensagem) {
      mostrarMensagem(mensagem, tipo);
    } else if (tinhaSelecao) {
      mostrarMensagem('Seleção limpa com sucesso. Escolha novos assentos para reservar.', 'sucesso');
    } else {
      mostrarMensagem('Nenhum assento está selecionado no momento.', 'neutra');
    }
  }

  function renderizarListaAssentos() {
    if (!dom.lista) {
      return;
    }

    dom.lista.textContent = '';

    if (estado.selecionados.size === 0) {
      dom.lista.textContent = 'Nenhum assento selecionado no momento.';
      return;
    }

    const fragmento = document.createDocumentFragment();

    obterSelecionadosOrdenados().forEach((identificador) => {
      const tag = document.createElement('span');
      tag.className = 'tag-assento';
      tag.textContent = identificador;
      fragmento.appendChild(tag);
    });

    dom.lista.appendChild(fragmento);
  }

  function atualizarResumo() {
    const total = estado.assentos.length;
    const ocupados = estado.assentos.filter((assento) => assento.classList.contains('ocupado')).length;
    const selecionados = estado.selecionados.size;
    const livres = Math.max(0, total - ocupados - selecionados);

    definirTexto(
      dom.contador,
      formatarContagem(selecionados, 'assento selecionado', 'assentos selecionados')
    );
    definirTexto(dom.statTotal, formatarContagem(total, 'Lugar', 'Lugares'));
    definirTexto(dom.statLivres, formatarContagem(livres, 'Livre', 'Livres'));
    definirTexto(dom.statOcupados, formatarContagem(ocupados, 'Ocupado', 'Ocupados'));
    definirTexto(dom.statSelecionados, formatarContagem(selecionados, 'Selecionado', 'Selecionados'));

    renderizarListaAssentos();
  }

  /* ======================================================================
     4. TEMAS (RF08) — sem persistência, conforme DRI
     ====================================================================== */

  function aplicarTema(tema) {
    if (!TEMAS_VALIDOS.includes(tema)) {
      return;
    }

    const raiz = document.documentElement;

    if (tema === 'light') {
      raiz.removeAttribute('data-theme');
    } else {
      raiz.setAttribute('data-theme', tema);
    }

    dom.botoesTema.forEach((botao) => {
      const ativo = botao.dataset.temaOpcao === tema;
      botao.classList.toggle('ativo', ativo);
      botao.setAttribute('aria-pressed', ativo ? 'true' : 'false');
    });
  }

  function aplicarTemaInicial() {
    const botaoAtivo = dom.botoesTema.find((botao) => botao.classList.contains('ativo'));
    aplicarTema(botaoAtivo ? botaoAtivo.dataset.temaOpcao : 'light');
  }

  function tratarCliqueTema(evento) {
    aplicarTema(evento.currentTarget.dataset.temaOpcao);
    tocarSom(dom.audioClique);
    fecharMenu(true);
  }

  /* ======================================================================
     5. MENU DE OPÇÕES
     ====================================================================== */

  function menuEstaAberto() {
    return Boolean(dom.menu && !dom.menu.classList.contains('oculta'));
  }

  function abrirMenu() {
    if (!dom.menu || !dom.btnMenu) {
      return;
    }

    dom.menu.classList.remove('oculta');
    dom.btnMenu.setAttribute('aria-expanded', 'true');
  }

  function fecharMenu(devolverFoco = false) {
    if (!dom.menu) {
      return;
    }

    const estavaAberto = menuEstaAberto();
    dom.menu.classList.add('oculta');

    if (dom.btnMenu) {
      dom.btnMenu.setAttribute('aria-expanded', 'false');

      if (estavaAberto && devolverFoco) {
        dom.btnMenu.focus();
      }
    }
  }

  function alternarMenu() {
    if (menuEstaAberto()) {
      fecharMenu(true);
    } else {
      abrirMenu();
    }
  }

  function tratarCliqueForaMenu(evento) {
    if (!menuEstaAberto() || !dom.menu) {
      return;
    }

    const alvo = evento.target;

    if (!(alvo instanceof Node)) {
      return;
    }

    if (dom.menu.contains(alvo) || (dom.btnMenu && dom.btnMenu.contains(alvo))) {
      return;
    }

    fecharMenu(false);
  }

  /* ======================================================================
     6. SOM (RF11)
     ====================================================================== */

  function atualizarControleSom() {
    if (dom.btnToggleSom) {
      dom.btnToggleSom.classList.toggle('ativo', estado.somAtivado);
      dom.btnToggleSom.setAttribute('aria-pressed', estado.somAtivado ? 'true' : 'false');
    }

    definirTexto(dom.textoSom, estado.somAtivado ? 'Som: Ativado' : 'Som: Desativado');
    definirTexto(dom.iconeSom, estado.somAtivado ? '🔊' : '🔇');
  }

  function tratarCliqueAlternarSom() {
    estado.somAtivado = !estado.somAtivado;
    atualizarControleSom();

    if (estado.somAtivado) {
      tocarSom(dom.audioClique);
    }

    fecharMenu(true);
  }

  /* ======================================================================
     7. CONFIRMAÇÃO SIMULADA E COMPROVANTE (RF09/RF10)
     ====================================================================== */

  function gerarCodigoReserva(data) {
    const doisDigitos = (numero) => String(numero).padStart(2, '0');
    const dataParte = [
      data.getFullYear(),
      doisDigitos(data.getMonth() + 1),
      doisDigitos(data.getDate())
    ].join('');
    const horaParte = `${doisDigitos(data.getHours())}${doisDigitos(data.getMinutes())}`;
    const alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let sufixo = '';

    for (let i = 0; i < 4; i += 1) {
      sufixo += alfabeto.charAt(Math.floor(Math.random() * alfabeto.length));
    }

    return `#SENTA-${dataParte}-${horaParte}-${sufixo}`;
  }

  function preencherComprovante(reserva) {
    definirTexto(dom.comprovanteAssentos, reserva.assentos.join(', '));
    definirTexto(dom.comprovanteQuantidade, String(reserva.quantidade));
    definirTexto(dom.comprovanteCodigo, reserva.codigo);
  }

  function confirmarReserva() {
    if (estado.selecionados.size === 0) {
      mostrarMensagem(
        'Selecione pelo menos um assento disponível antes de confirmar a reserva.',
        'alerta'
      );
      tocarSom(dom.audioAlerta);
      return;
    }

    const assentos = obterSelecionadosOrdenados();
    const dataHora = new Date();
    const codigo = gerarCodigoReserva(dataHora);

    estado.reservaAtual = {
      assentos,
      quantidade: assentos.length,
      codigo,
      dataHora
    };

    preencherComprovante(estado.reservaAtual);
    mostrarMensagem(
      `Reserva simulada confirmada para ${assentos.join(', ')}.`,
      'sucesso'
    );
    tocarSom(dom.audioConfirmar);
    abrirModal(dom.modalComprovante, dom.btnConfirmar);
  }

  function fecharComprovanteENovaReserva() {
    tocarSom(dom.audioClique);
    fecharModal(true);
    estado.reservaAtual = null;
    limparSelecao({
      tocarClique: false,
      mensagem: 'Reserva finalizada. Selecione novos assentos para uma nova reserva.',
      tipo: 'sucesso'
    });
  }

  /* ======================================================================
     8. DESENHO E DOWNLOAD DO COMPROVANTE EM PNG (CANVAS)
     ====================================================================== */

  function desenharLinhaHorizontal(ctx, x, y, largura, cor) {
    ctx.save();
    ctx.strokeStyle = cor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + largura, y);
    ctx.stroke();
    ctx.restore();
  }

  function desenharRetanguloArredondado(ctx, x, y, largura, altura, raio) {
    const r = Math.min(raio, largura / 2, altura / 2);

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + largura - r, y);
    ctx.quadraticCurveTo(x + largura, y, x + largura, y + r);
    ctx.lineTo(x + largura, y + altura - r);
    ctx.quadraticCurveTo(x + largura, y + altura, x + largura - r, y + altura);
    ctx.lineTo(x + r, y + altura);
    ctx.quadraticCurveTo(x, y + altura, x, y + altura - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function desenharTextoQuebrado(ctx, texto, x, y, larguraMaxima, alturaLinha) {
    const palavras = String(texto || '').split(/\s+/).filter(Boolean);
    let linha = '';
    let yAtual = y;

    palavras.forEach((palavra) => {
      const tentativa = linha ? `${linha} ${palavra}` : palavra;

      if (linha && ctx.measureText(tentativa).width > larguraMaxima) {
        ctx.fillText(linha, x, yAtual);
        yAtual += alturaLinha;
        linha = palavra;
      } else {
        linha = tentativa;
      }
    });

    if (linha) {
      ctx.fillText(linha, x, yAtual);
      yAtual += alturaLinha;
    }

    return yAtual;
  }

  function formatoDataHora(data) {
    const valor = data instanceof Date && !Number.isNaN(data.getTime()) ? data : new Date();
    const doisDigitos = (numero) => String(numero).padStart(2, '0');

    return [
      `${doisDigitos(valor.getDate())}/${doisDigitos(valor.getMonth() + 1)}/${valor.getFullYear()}`,
      `às ${doisDigitos(valor.getHours())}:${doisDigitos(valor.getMinutes())}`
    ].join(' ');
  }

  function desenharEtiquetaCodigo(ctx, codigo, x, y) {
    let tamanhoFonte = 17;

    do {
      ctx.font = `bold ${tamanhoFonte}px Arial, Helvetica, sans-serif`;
      if (ctx.measureText(codigo).width <= 450 || tamanhoFonte <= 11) {
        break;
      }
      tamanhoFonte -= 1;
    } while (true);

    const larguraTexto = ctx.measureText(codigo).width;
    const larguraCaixa = Math.min(460, larguraTexto + 24);
    const alturaCaixa = 36;

    desenharRetanguloArredondado(ctx, x, y, larguraCaixa, alturaCaixa, 8);
    ctx.fillStyle = '#E6F5EE';
    ctx.fill();
    ctx.strokeStyle = '#68B898';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#14533B';
    ctx.textBaseline = 'middle';
    ctx.fillText(codigo, x + 12, y + alturaCaixa / 2);
    ctx.textBaseline = 'alphabetic';
  }

  function desenharComprovante(reserva, canvas) {
    const largura = 800;
    const altura = 450;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Contexto 2D indisponível.');
    }

    canvas.width = largura;
    canvas.height = altura;

    ctx.clearRect(0, 0, largura, altura);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, largura, altura);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    // Faixa superior
    ctx.fillStyle = '#23966B';
    ctx.fillRect(0, 0, largura, 104);
    ctx.fillStyle = '#196F4E';
    ctx.fillRect(0, 104, largura, 4);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px Arial, Helvetica, sans-serif';
    ctx.fillText('SENTA', 48, 58);
    ctx.font = '16px Arial, Helvetica, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillText('Comprovante de Reserva · Simulação Acadêmica', 48, 84);

    ctx.textAlign = 'right';
    ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('IFCE CAMPUS MARANGUAPE', 752, 52);
    ctx.font = '13px Arial, Helvetica, sans-serif';
    ctx.fillText('Desenvolvimento Web I · 2026', 752, 74);
    ctx.textAlign = 'left';

    // Evento
    ctx.fillStyle = '#4B6358';
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.fillText('EVENTO', 48, 140);

    ctx.fillStyle = '#132A21';
    ctx.font = 'bold 18px Arial, Helvetica, sans-serif';
    let y = desenharTextoQuebrado(ctx, NOME_EVENTO, 48, 164, 704, 25);

    desenharLinhaHorizontal(ctx, 48, y + 2, 704, '#D5E3DC');
    y += 30;

    // Assentos
    ctx.fillStyle = '#4B6358';
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.fillText('ASSENTOS RESERVADOS', 48, y);
    y += 26;

    ctx.fillStyle = '#23966B';
    ctx.font = 'bold 16px Arial, Helvetica, sans-serif';
    y = desenharTextoQuebrado(ctx, reserva.assentos.join(', '), 48, y, 704, 23);

    desenharLinhaHorizontal(ctx, 48, y + 2, 704, '#D5E3DC');
    y += 30;

    // Quantidade e código
    ctx.fillStyle = '#4B6358';
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.fillText('QUANTIDADE', 48, y);
    ctx.fillText('CÓDIGO SIMULADO', 250, y);

    ctx.fillStyle = '#132A21';
    ctx.font = 'bold 26px Arial, Helvetica, sans-serif';
    ctx.fillText(String(reserva.quantidade), 48, y + 34);

    ctx.fillStyle = '#14533B';
    ctx.font = 'bold 17px Arial, Helvetica, sans-serif';
    desenharEtiquetaCodigo(ctx, reserva.codigo, 250, y + 10);

    // Rodapé
    ctx.fillStyle = '#4B6358';
    ctx.font = '13px Arial, Helvetica, sans-serif';
    ctx.fillText(`Emitido em ${formatoDataHora(reserva.dataHora)}`, 48, 402);

    desenharLinhaHorizontal(ctx, 48, 414, 704, '#D5E3DC');
    ctx.fillStyle = '#4B6358';
    ctx.font = '11px Arial, Helvetica, sans-serif';
    ctx.fillText(
      'Documento gerado localmente no navegador. Reserva simulada, sem validade oficial.',
      48,
      436
    );
  }

  function criarNomeArquivoPng(codigo) {
    const limpo = String(codigo || '')
      .replace(/^#/, '')
      .replace(/^SENTA-/i, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();

    return `comprovante-senta-${limpo || 'reserva'}.png`;
  }

  function baixarComprovantePng() {
    if (!estado.reservaAtual) {
      mostrarMensagem('Nenhuma reserva ativa para gerar o comprovante.', 'alerta');
      tocarSom(dom.audioAlerta);
      return;
    }

    if (!dom.canvasComprovante) {
      mostrarMensagem('Não foi possível localizar a área de desenho do comprovante.', 'alerta');
      return;
    }

    try {
      desenharComprovante(estado.reservaAtual, dom.canvasComprovante);

      const urlImagem = dom.canvasComprovante.toDataURL('image/png');

      if (typeof urlImagem !== 'string' || !urlImagem.startsWith('data:image/png')) {
        throw new Error('Falha ao exportar a imagem PNG.');
      }

      const link = document.createElement('a');
      link.href = urlImagem;
      link.download = criarNomeArquivoPng(estado.reservaAtual.codigo);
      link.rel = 'noopener';
      link.style.display = 'none';

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (erro) {
      mostrarMensagem(
        'Não foi possível gerar ou baixar o comprovante em PNG. Tente novamente.',
        'alerta'
      );
    }
  }

  /* ======================================================================
     9. MODAIS, FOCO E TECLADO
     ====================================================================== */

  function obterFocaveis(modal) {
    const seletor = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(', ');

    return Array.from(modal.querySelectorAll(seletor)).filter((elemento) => {
      if (elemento.hasAttribute('hidden') || elemento.getAttribute('aria-hidden') === 'true') {
        return false;
      }
      return !elemento.closest('.oculta');
    });
  }

  function focarModal(modal) {
    const idTitulo = modal.getAttribute('aria-labelledby');
    const titulo = (idTitulo && document.getElementById(idTitulo)) || modal.querySelector('h2, h1');

    if (titulo) {
      if (!titulo.hasAttribute('tabindex')) {
        titulo.setAttribute('tabindex', '-1');
      }

      try {
        titulo.focus({ preventScroll: true });
      } catch (erro) {
        titulo.focus();
      }
      return;
    }

    const focaveis = obterFocaveis(modal);

    if (focaveis.length > 0) {
      focaveis[0].focus();
    }
  }

  function abrirModal(modal, origem) {
    if (!modal) {
      return;
    }

    if (estado.modalAberto === modal) {
      return;
    }

    if (estado.modalAberto) {
      fecharModal(false);
    }

    if (menuEstaAberto()) {
      fecharMenu(false);
    }

    modal.classList.remove('oculta');
    estado.modalAberto = modal;
    estado.origemModal = origem instanceof HTMLElement ? origem : null;

    focarModal(modal);
  }

  function fecharModal(devolverFoco = true) {
    if (!estado.modalAberto) {
      return;
    }

    const modal = estado.modalAberto;
    const origem = estado.origemModal;

    modal.classList.add('oculta');
    estado.modalAberto = null;
    estado.origemModal = null;

    if (!devolverFoco || !origem || !document.contains(origem)) {
      return;
    }

    if (!origem.closest('.oculta')) {
      origem.focus();
    }
  }

  function manterFocoNoModal(evento) {
    const modal = estado.modalAberto;

    if (!modal) {
      return;
    }

    const focaveis = obterFocaveis(modal);

    if (focaveis.length === 0) {
      evento.preventDefault();
      return;
    }

    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    const ativo = document.activeElement;
    const indice = focaveis.indexOf(ativo);

    if (indice === -1) {
      evento.preventDefault();
      (evento.shiftKey ? ultimo : primeiro).focus();
      return;
    }

    if (evento.shiftKey && indice === 0) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && indice === focaveis.length - 1) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  function tratarTecladoGlobal(evento) {
    if (evento.key === 'Escape') {
      if (estado.modalAberto) {
        evento.preventDefault();
        fecharModal(true);
        return;
      }

      if (menuEstaAberto()) {
        evento.preventDefault();
        fecharMenu(true);
      }
      return;
    }

    if (evento.key === 'Tab' && estado.modalAberto) {
      manterFocoNoModal(evento);
    }
  }

  function tratarCliqueOverlay(evento) {
    if (evento.target === evento.currentTarget) {
      fecharModal(true);
    }
  }

  function abrirGuia() {
    tocarSom(dom.audioClique);
    fecharMenu(false);
    abrirModal(dom.modalGuia, dom.btnMenu);
  }

  function abrirSobre() {
    tocarSom(dom.audioClique);
    fecharMenu(false);
    abrirModal(dom.modalSobre, dom.btnMenu);
  }

  /* ======================================================================
     10. REGISTRO DE EVENTOS E INICIALIZAÇÃO
     ====================================================================== */

  function configurarEstadoInicialSom() {
    estado.somAtivado = true;

    if (!dom.btnToggleSom) {
      return;
    }

    const atributo = dom.btnToggleSom.getAttribute('aria-pressed');

    if (atributo !== null) {
      estado.somAtivado = atributo === 'true';
    } else {
      estado.somAtivado = dom.btnToggleSom.classList.contains('ativo');
    }
  }

  function registrarEventos() {
    if (dom.mapa) {
      dom.mapa.addEventListener('click', tratarCliqueAssento);
    }

    if (dom.btnLimpar) {
      dom.btnLimpar.addEventListener('click', () => limparSelecao());
    }

    if (dom.btnConfirmar) {
      dom.btnConfirmar.addEventListener('click', confirmarReserva);
    }

    if (dom.btnMenu) {
      dom.btnMenu.addEventListener('click', () => {
        tocarSom(dom.audioClique);
        alternarMenu();
      });
    }

    dom.botoesTema.forEach((botao) => {
      botao.addEventListener('click', tratarCliqueTema);
    });

    if (dom.btnToggleSom) {
      dom.btnToggleSom.addEventListener('click', tratarCliqueAlternarSom);
    }

    if (dom.btnAbrirGuia) {
      dom.btnAbrirGuia.addEventListener('click', abrirGuia);
    }

    if (dom.btnAbrirSobre) {
      dom.btnAbrirSobre.addEventListener('click', abrirSobre);
    }

    if (dom.btnFecharGuia) {
      dom.btnFecharGuia.addEventListener('click', () => {
        tocarSom(dom.audioClique);
        fecharModal(true);
      });
    }

    if (dom.btnFecharSobre) {
      dom.btnFecharSobre.addEventListener('click', () => {
        tocarSom(dom.audioClique);
        fecharModal(true);
      });
    }

    if (dom.btnFecharComprovante) {
      dom.btnFecharComprovante.addEventListener('click', fecharComprovanteENovaReserva);
    }

    if (dom.btnBaixarPng) {
      dom.btnBaixarPng.addEventListener('click', baixarComprovantePng);
    }

    dom.modais.forEach((modal) => {
      modal.addEventListener('click', tratarCliqueOverlay);
    });

    document.addEventListener('click', tratarCliqueForaMenu);
    document.addEventListener('keydown', tratarTecladoGlobal);
  }

  function iniciar() {
    if (estado.iniciado) {
      return;
    }

    estado.iniciado = true;
    cachearElementos();

    if (!dom.mapa) {
      return;
    }

    estado.assentos = Array.from(dom.mapa.querySelectorAll('.assento[data-assento]'));

    estado.assentos.forEach((assento) => {
      if (assentoEstaBloqueado(assento)) {
        return;
      }

      const selecionado = assento.classList.contains('selecionado');

      if (selecionado) {
        estado.selecionados.add(assento.dataset.assento);
      }

      atualizarAssento(assento, selecionado);
    });

    if (dom.btnMenu && dom.menu) {
      dom.btnMenu.setAttribute('aria-expanded', String(!dom.menu.classList.contains('oculta')));
    }

    configurarEstadoInicialSom();
    atualizarControleSom();
    aplicarTemaInicial();
    atualizarResumo();

    if (dom.painelMensagens && !dom.painelMensagens.textContent.trim()) {
      mostrarMensagem(MENSAGEM_INICIAL, 'neutra');
    }

    registrarEventos();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  } else {
    iniciar();
  }
})();
