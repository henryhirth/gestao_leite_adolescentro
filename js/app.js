/* =========================================================================
   LEITEFÁCIL — LÓGICA DE NEGÓCIO, INTERAÇÃO E RENDERIZAÇÃO DAS TELAS
   ========================================================================= */

let estado = carregarDadosAtivos();
let configConta = obterConfigConta();
let filtroAtual = 'Todos';

// =========================================================================
// UTILITÁRIOS DE INTERFACE E NAVEGAÇÃO
// =========================================================================

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function mostrarToast(mensagem) {
  const toast = document.getElementById('toast');
  toast.textContent = mensagem;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}

function mudarAba(aba) {
  document.querySelectorAll('.tab-content').forEach(sec => sec.classList.add('hidden'));
  document.getElementById(`tab-${aba}`).classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('text-agro-dark', 'border-agro-dark', 'font-extrabold');
    btn.classList.add('text-agro-muted', 'border-transparent', 'font-bold');
  });

  const ativo = document.getElementById(`nav-${aba}`);
  ativo.classList.remove('text-agro-muted', 'border-transparent', 'font-bold');
  ativo.classList.add('text-agro-dark', 'border-agro-dark', 'font-extrabold');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function fecharModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// =========================================================================
// ALTERNÂNCIA DE MODO (DEMONSTRAÇÃO vs USO REAL DO ZERO)
// =========================================================================

function atualizarIndicadorModo() {
  const modo = obterModoAtivo();
  const btnHeader = document.getElementById('btn-modo-header');
  const faixaDemo = document.getElementById('faixa-modo-demo');

  if (modo === 'demo') {
    btnHeader.textContent = '🧪 Demo';
    btnHeader.className = 'text-xs px-2.5 py-2 rounded-lg font-extrabold border border-amber-300 bg-amber-400 text-gray-950 transition active:scale-95';
    faixaDemo.classList.remove('hidden');
  } else {
    btnHeader.textContent = '🚜 Uso Real';
    btnHeader.className = 'text-xs px-2.5 py-2 rounded-lg font-extrabold border border-green-400 bg-green-700 text-white transition active:scale-95';
    faixaDemo.classList.add('hidden');
  }
}

function alternarModoOperacao() {
  const modoAtual = obterModoAtivo();
  const proximoModo = modoAtual === 'demo' ? 'real' : 'demo';
  estado = definirModoOperacao(proximoModo);
  renderizarTudo();

  if (proximoModo === 'real') {
    mostrarToast('🚜 Modo Uso Real ativado! Base limpa pronta para seus dados.');
  } else {
    mostrarToast('🧪 Modo Demonstração ativado com dados de exemplo.');
  }
}

function selecionarModoViaConfig(modoEscolhido) {
  estado = definirModoOperacao(modoEscolhido);
  atualizarBotoesModoNoModal();
  renderizarTudo();
  mostrarToast(
    modoEscolhido === 'real'
      ? '🚜 Alternado para Uso Real (Do Zero)'
      : '🧪 Alternado para Modo Demonstração'
  );
}

function atualizarBotoesModoNoModal() {
  const modo = obterModoAtivo();
  const btnDemo = document.getElementById('btn-config-demo');
  const btnReal = document.getElementById('btn-config-real');

  if (modo === 'demo') {
    btnDemo.className = 'h-11 rounded-lg font-extrabold text-xs border-2 border-amber-500 bg-amber-100 text-gray-950 transition';
    btnReal.className = 'h-11 rounded-lg font-extrabold text-xs border-2 border-gray-300 bg-white text-agro-muted transition';
  } else {
    btnReal.className = 'h-11 rounded-lg font-extrabold text-xs border-2 border-agro-dark bg-agro-dark text-white transition';
    btnDemo.className = 'h-11 rounded-lg font-extrabold text-xs border-2 border-gray-300 bg-white text-agro-muted transition';
  }
}

function resetarDadosDemo() {
  if (confirm('Deseja restaurar os dados originais da demonstração?')) {
    estado = restaurarBaseDemo();
    renderizarTudo();
    mostrarToast('↻ Dados originais da demonstração restaurados!');
  }
}

// =========================================================================
// CONFIGURAÇÕES DA CONTA, PREÇO DO LITRO E META DIÁRIA
// =========================================================================

function abrirModalConfig() {
  configConta = obterConfigConta();
  document.getElementById('config-nome-propriedade').value = configConta.nomePropriedade;
  document.getElementById('config-nome-produtor').value = configConta.nomeProdutor;
  document.getElementById('config-preco-litro').value = Number(configConta.precoLitro).toFixed(2);
  document.getElementById('config-meta-diaria').value = configConta.metaDiaria;

  atualizarBotoesModoNoModal();
  document.getElementById('modal-config').classList.remove('hidden');
}

function salvarConfiguracoes(e) {
  e.preventDefault();
  const nomePropriedade = document.getElementById('config-nome-propriedade').value.trim();
  const nomeProdutor = document.getElementById('config-nome-produtor').value.trim();
  const precoLitro = parseFloat(document.getElementById('config-preco-litro').value);
  const metaDiaria = parseFloat(document.getElementById('config-meta-diaria').value);

  if (nomePropriedade && nomeProdutor && precoLitro > 0 && metaDiaria > 0) {
    configConta = {
      nomePropriedade,
      nomeProdutor,
      precoLitro,
      metaDiaria
    };
    salvarConfigConta(configConta);
    fecharModal('modal-config');
    renderizarDashboard();
    mostrarToast('✓ Configurações da conta atualizadas!');
  }
}

// =========================================================================
// RENDERIZAÇÃO DO DASHBOARD (INÍCIO)
// =========================================================================

function renderizarDashboard() {
  configConta = obterConfigConta();

  // Atualiza identidade da propriedade no cabeçalho e saudação
  document.getElementById('header-nome-propriedade').textContent = configConta.nomePropriedade;
  document.getElementById('saudacao-produtor').textContent = `Olá, ${configConta.nomeProdutor}`;

  // Data real formatada em português
  const opcoesData = { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' };
  const dataFormatada = new Date().toLocaleDateString('pt-BR', opcoesData);
  document.getElementById('data-hoje').textContent =
    dataFormatada.charAt(0).toUpperCase() + dataFormatada.slice(1);

  // Indicadores de Leite e Rebanho
  const totalLitrosHoje = estado.ordenhasHoje.reduce((acc, item) => acc + Number(item.litros), 0);
  const vacasLactacao = estado.animais.filter(a => a.status === 'Em lactação').length;
  const mediaPorVaca = vacasLactacao > 0 ? (totalLitrosHoje / vacasLactacao).toFixed(1) : '0.0';

  document.getElementById('kpi-litros-hoje').textContent = totalLitrosHoje.toFixed(1).replace('.0', '');
  document.getElementById('kpi-ordenhas-hoje').textContent = `${estado.ordenhasHoje.length} ordenha(s) no tanque`;
  document.getElementById('kpi-vacas-lactacao').textContent = vacasLactacao;
  document.getElementById('kpi-media-vaca').textContent = `Média: ${mediaPorVaca} L/vaca`;

  // Barra de Progresso da Meta Diária
  const meta = configConta.metaDiaria || 130;
  const pctMeta = Math.min(Math.round((totalLitrosHoje / meta) * 100), 100);
  document.getElementById('texto-meta-progresso').textContent =
    `Meta diária: ${totalLitrosHoje.toFixed(1).replace('.0', '')} / ${meta} L (${pctMeta}%)`;

  const barraMeta = document.getElementById('barra-meta-diaria');
  barraMeta.style.width = `${pctMeta}%`;
  barraMeta.className = pctMeta >= 100
    ? 'h-full bg-green-600 transition-all duration-500 rounded-full'
    : 'h-full bg-agro-primary transition-all duration-500 rounded-full';

  // Gestão Financeira Estimada
  const preco = configConta.precoLitro || 2.45;
  const receitaHoje = totalLitrosHoje * preco;
  const litros6Dias = estado.historicoDias.reduce((acc, d) => acc + Number(d.litros), 0);
  const receita7Dias = (litros6Dias + totalLitrosHoje) * preco;

  document.getElementById('badge-preco-litro').textContent = preco.toFixed(2).replace('.', ',');
  document.getElementById('kpi-receita-hoje').textContent = formatarMoeda(receitaHoje);
  document.getElementById('kpi-receita-7dias').textContent = formatarMoeda(receita7Dias);

  // Gráfico Dinâmico dos Últimos 7 Dias
  const dadosGrafico = [
    ...estado.historicoDias,
    { dia: 'Hoje', litros: totalLitrosHoje, hoje: true }
  ];
  const maxLitros = Math.max(...dadosGrafico.map(d => d.litros), meta, 50);

  const containerGrafico = document.getElementById('grafico-7-dias');
  containerGrafico.innerHTML = dadosGrafico.map(item => {
    const alturaPercentual = item.litros > 0
      ? Math.max(Math.round((item.litros / maxLitros) * 100), 12)
      : 6;
    const corBarra = item.hoje
      ? 'bg-agro-primary ring-2 ring-green-300'
      : item.litros > 0 ? 'bg-gray-400' : 'bg-gray-200';
    const corTexto = item.hoje ? 'text-agro-dark font-black' : 'text-agro-muted font-bold';

    return `
      <div class="flex flex-col items-center justify-end h-full">
        <span class="text-[11px] ${corTexto} mb-1">${Math.round(item.litros)}</span>
        <div class="w-full ${corBarra} rounded-t-lg transition-all duration-500" style="height: ${alturaPercentual}%"></div>
        <span class="text-xs ${corTexto} mt-1.5">${item.dia}</span>
      </div>
    `;
  }).join('');

  // Alertas Próximos (Carência + Tarefas Pendentes)
  const vacasCarencia = estado.animais.filter(a => a.carencia);
  const pendentes = estado.manejo.filter(t => !t.concluido).slice(0, 3);
  const containerAlertas = document.getElementById('lista-alertas-dashboard');

  let htmlAlertas = '';

  vacasCarencia.forEach(v => {
    htmlAlertas += `
      <div class="flex items-center justify-between p-3 rounded-xl border-2 bg-red-50 border-red-400">
        <div>
          <span class="text-xs font-black uppercase text-red-800">⚠️ CARÊNCIA / DESCARTAR LEITE</span>
          <p class="text-sm font-extrabold text-red-950">${v.nome} (#${v.brinco}) em tratamento</p>
        </div>
        <button onclick="verFichaAnimal(${v.id})" class="bg-red-700 text-white font-extrabold text-xs px-3 py-2 rounded-lg shrink-0">
          Ver Ficha
        </button>
      </div>
    `;
  });

  pendentes.forEach(t => {
    htmlAlertas += `
      <div class="flex items-center justify-between p-3 rounded-xl border ${t.urgente ? 'bg-amber-50 border-amber-300' : 'bg-gray-50 border-gray-200'}">
        <div>
          <span class="text-xs font-extrabold uppercase ${t.urgente ? 'text-amber-800' : 'text-agro-muted'}">${t.tipo} • ${t.data}</span>
          <p class="text-sm font-extrabold text-agro-ink">${t.titulo}</p>
        </div>
        <button onclick="concluirTarefa(${t.id})" class="bg-white border-2 border-agro-primary text-agro-primary font-extrabold text-xs px-3 py-2 rounded-lg active:bg-agro-primary active:text-white shrink-0">
          ✓ Dar Baixa
        </button>
      </div>
    `;
  });

  if (!htmlAlertas) {
    htmlAlertas = `<p class="text-sm font-semibold text-green-700 bg-green-50 p-3 rounded-xl">✓ Nenhuma pendência sanitária ou reprodutiva!</p>`;
  }

  containerAlertas.innerHTML = htmlAlertas;
}

// =========================================================================
// EXPORTAR RELATÓRIO PARA WHATSAPP
// =========================================================================

function exportarWhatsApp() {
  configConta = obterConfigConta();
  const dataCurta = new Date().toLocaleDateString('pt-BR');
  const totalLitrosHoje = estado.ordenhasHoje.reduce((acc, item) => acc + Number(item.litros), 0);
  const vacasLactacao = estado.animais.filter(a => a.status === 'Em lactação').length;
  const mediaPorVaca = vacasLactacao > 0 ? (totalLitrosHoje / vacasLactacao).toFixed(1) : '0.0';
  const receitaHoje = formatarMoeda(totalLitrosHoje * configConta.precoLitro);

  const vacasCarencia = estado.animais.filter(a => a.carencia);
  const pendentes = estado.manejo.filter(t => !t.concluido);

  const linhasAlertas = [];
  vacasCarencia.forEach(v => linhasAlertas.push(`- ⚠️ CARÊNCIA: ${v.nome} (#${v.brinco}) — Descartar leite`));
  pendentes.forEach(t => linhasAlertas.push(`- ${t.tipo}: ${t.titulo} (${t.data})`));

  const texto = [
    `🐄 *RESUMO GESTÃOLEITE — ${configConta.nomePropriedade}*`,
    `👤 Produtor(a): ${configConta.nomeProdutor}`,
    `📅 Data: ${dataCurta}`,
    ``,
    `🥛 *Produção Hoje:* ${totalLitrosHoje.toFixed(1)} Litros`,
    `📊 *Média por Vaca:* ${mediaPorVaca} L (${vacasLactacao} em lactação)`,
    `💰 *Receita Estimada:* ${receitaHoje} (R$ ${Number(configConta.precoLitro).toFixed(2).replace('.', ',')}/L)`,
    ``,
    `🔔 *Alertas do Dia:*`,
    linhasAlertas.length > 0 ? linhasAlertas.join('\n') : `- Nenhuma pendência hoje.`
  ].join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).catch(() => {});
  }

  document.getElementById('texto-preview-whatsapp').textContent = texto;
  document.getElementById('link-abrir-whatsapp').href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  document.getElementById('modal-whatsapp').classList.remove('hidden');
  mostrarToast('✓ Resumo copiado para enviar no WhatsApp!');
}

// =========================================================================
// REBANHO (FILTROS, BUSCA, FICHA E CARÊNCIA)
// =========================================================================

function filtrarRebanho(status) {
  filtroAtual = status;
  document.querySelectorAll('.filtro-btn').forEach(btn => {
    btn.classList.remove('bg-agro-dark', 'text-white', 'shadow');
    btn.classList.add('text-agro-ink');
  });
  const ativo = document.getElementById(`filtro-${status}`);
  ativo.classList.add('bg-agro-dark', 'text-white', 'shadow');
  ativo.classList.remove('text-agro-ink');

  renderizarRebanho();
}

function limparBuscaRebanho() {
  document.getElementById('busca-rebanho').value = '';
  renderizarRebanho();
}

function renderizarRebanho() {
  const lista = document.getElementById('lista-animais');
  const termoInput = document.getElementById('busca-rebanho');
  const termo = termoInput ? termoInput.value.trim().toLowerCase() : '';

  const btnLimpar = document.getElementById('btn-limpar-busca');
  if (btnLimpar) {
    btnLimpar.classList.toggle('hidden', termo.length === 0);
  }

  const filtrados = estado.animais.filter(a => {
    const bateStatus = filtroAtual === 'Todos' || a.status === filtroAtual;
    const bateBusca = !termo ||
      a.nome.toLowerCase().includes(termo) ||
      a.brinco.toLowerCase().includes(termo);
    return bateStatus && bateBusca;
  });

  if (estado.animais.length === 0) {
    lista.innerHTML = `
      <div class="bg-white p-6 rounded-2xl border-2 border-gray-300 text-center space-y-2">
        <p class="text-lg font-extrabold text-agro-ink">Seu rebanho está vazio</p>
        <p class="text-xs font-medium text-agro-muted">Toque em "+ Novo Animal" acima para cadastrar sua primeira vaca.</p>
      </div>
    `;
    return;
  }

  if (filtrados.length === 0) {
    lista.innerHTML = `
      <div class="bg-white p-6 rounded-2xl border-2 border-gray-300 text-center">
        <p class="text-base font-extrabold text-agro-ink">Nenhum animal encontrado</p>
        <p class="text-xs font-medium text-agro-muted mt-1">Tente limpar a busca ou trocar o filtro acima.</p>
      </div>
    `;
    return;
  }

  lista.innerHTML = filtrados.map(animal => {
    const emLactacao = animal.status === 'Em lactação';
    const emCarencia = Boolean(animal.carencia);

    const badgeCor = emLactacao
      ? 'bg-green-100 text-green-900 border-green-300'
      : animal.status === 'Seca'
        ? 'bg-amber-100 text-amber-900 border-amber-300'
        : 'bg-blue-100 text-blue-900 border-blue-300';

    const bordaCard = emCarencia ? 'border-red-500 bg-red-50/40' : 'border-gray-300 bg-white';

    return `
      <div class="${bordaCard} p-4 rounded-2xl border-2 shadow-sm space-y-3">
        ${emCarencia ? `
          <div class="bg-red-600 text-white text-xs font-black px-3 py-1.5 rounded-lg tracking-wide text-center">
            ⚠️ CARÊNCIA — DESCARTAR LEITE
          </div>
        ` : ''}

        <div class="flex items-start justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="bg-gray-900 text-white text-xs font-black px-2.5 py-1 rounded-md">#${animal.brinco}</span>
              <h3 class="text-xl font-black text-agro-ink">${animal.nome}</h3>
            </div>
            <p class="text-sm font-bold text-agro-muted mt-1">Raça: ${animal.raca} • ${animal.idade}</p>
          </div>
          <span class="text-xs font-extrabold px-3 py-1.5 rounded-full border ${badgeCor}">
            ${animal.status}
          </span>
        </div>

        <div class="grid ${emLactacao ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5 pt-1">
          <button onclick="verFichaAnimal(${animal.id})"
            class="h-12 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-agro-ink font-extrabold text-sm rounded-xl transition">
            📋 Ver Ficha
          </button>
          ${emLactacao ? `
            <button onclick="irParaOrdenha(${animal.id})"
              class="h-12 ${emCarencia ? 'bg-red-700 hover:bg-red-800' : 'bg-agro-primary hover:bg-agro-dark'} text-white font-extrabold text-sm rounded-xl shadow transition">
              ${emCarencia ? '⚠️ Em Carência' : '🥛 Ordenhar'}
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function verFichaAnimal(id) {
  const animal = estado.animais.find(a => a.id === id);
  if (!animal) return;

  const litrosHoje = estado.ordenhasHoje
    .filter(o => o.animalId === id)
    .reduce((acc, o) => acc + Number(o.litros), 0);

  document.getElementById('ficha-brinco').textContent = `BRINCO #${animal.brinco}`;
  document.getElementById('ficha-nome').textContent = animal.nome;
  document.getElementById('ficha-raca').textContent = animal.raca;
  document.getElementById('ficha-status').textContent = animal.status;
  document.getElementById('ficha-idade').textContent = animal.idade;
  document.getElementById('ficha-producao').textContent = `${litrosHoje.toFixed(1)} Litros`;
  document.getElementById('ficha-obs').textContent = animal.obs || 'Sem observações registradas.';

  const boxCarencia = document.getElementById('box-carencia-ficha');
  const statusCarenciaTexto = document.getElementById('status-carencia-texto');
  const btnToggleCarencia = document.getElementById('btn-toggle-carencia');

  if (animal.carencia) {
    boxCarencia.className = 'p-3.5 rounded-xl border-2 border-red-500 bg-red-50 space-y-2';
    statusCarenciaTexto.textContent = '⚠️ EM CARÊNCIA — Leite proibido no tanque';
    statusCarenciaTexto.className = 'text-sm font-black text-red-800';
    btnToggleCarencia.textContent = '✓ Liberar Vaca da Carência';
    btnToggleCarencia.className = 'w-full h-12 rounded-xl font-extrabold text-sm bg-gray-900 text-white active:scale-98';
  } else {
    boxCarencia.className = 'p-3.5 rounded-xl border-2 border-gray-300 bg-gray-50 space-y-2';
    statusCarenciaTexto.textContent = '✓ Leite liberado para o tanque';
    statusCarenciaTexto.className = 'text-sm font-extrabold text-agro-dark';
    btnToggleCarencia.textContent = '⚠️ Marcar em Carência (Antibiótico / Mastite)';
    btnToggleCarencia.className = 'w-full h-12 rounded-xl font-extrabold text-sm bg-red-600 text-white active:scale-98';
  }

  btnToggleCarencia.onclick = () => alternarCarenciaAnimal(animal.id);

  const btnOrdenhar = document.getElementById('ficha-btn-ordenhar');
  if (animal.status === 'Em lactação') {
    btnOrdenhar.classList.remove('hidden');
    btnOrdenhar.onclick = () => {
      fecharModal('modal-ficha');
      irParaOrdenha(animal.id);
    };
  } else {
    btnOrdenhar.classList.add('hidden');
  }

  document.getElementById('modal-ficha').classList.remove('hidden');
}

function alternarCarenciaAnimal(id) {
  const animal = estado.animais.find(a => a.id === id);
  if (!animal) return;

  animal.carencia = !animal.carencia;
  salvarDadosAtivos(estado);
  renderizarTudo();
  verFichaAnimal(id);

  mostrarToast(
    animal.carencia
      ? `⚠️ ${animal.nome} marcada em CARÊNCIA! Tanque protegido.`
      : `✓ ${animal.nome} liberada para ordenha no tanque!`
  );
}

function abrirModalNovaVaca() {
  document.getElementById('modal-nova-vaca').classList.remove('hidden');
}

function salvarNovoAnimal(e) {
  e.preventDefault();
  const brinco = document.getElementById('nova-vaca-brinco').value.trim();
  const nome = document.getElementById('nova-vaca-nome').value.trim();
  const raca = document.getElementById('nova-vaca-raca').value;
  const status = document.getElementById('nova-vaca-status').value;
  const obsInput = document.getElementById('nova-vaca-obs').value.trim();

  estado.animais.unshift({
    id: Date.now(),
    brinco,
    nome,
    raca,
    status,
    idade: 'Cadastrada no app',
    carencia: false,
    obs: obsInput || 'Sem observações registradas.'
  });

  salvarDadosAtivos(estado);
  fecharModal('modal-nova-vaca');
  e.target.reset();
  renderizarTudo();
  mostrarToast(`✓ ${nome} (#${brinco}) adicionada ao rebanho!`);
}

// =========================================================================
// CONTROLE LEITEIRO (ORDENHA COM TRAVA DE CARÊNCIA)
// =========================================================================

function renderizarControleLeiteiro() {
  const select = document.getElementById('select-vaca-ordenha');
  const formOrdenha = document.getElementById('form-ordenha');
  const avisoSemVacas = document.getElementById('aviso-sem-vacas-lactacao');

  const vacasLactacao = estado.animais.filter(a => a.status === 'Em lactação');
  const vacasCarencia = vacasLactacao.filter(a => a.carencia);

  // Banner superior avisando sobre vacas em carência
  const bannerCarencia = document.getElementById('banner-aviso-carencia');
  if (vacasCarencia.length > 0) {
    const nomes = vacasCarencia.map(v => `${v.nome} (#${v.brinco})`).join(', ');
    document.getElementById('texto-aviso-carencia').textContent =
      `Vacas em carência hoje: ${nomes}. O leite delas deve ser ordenhado por último e descartado.`;
    bannerCarencia.classList.remove('hidden');
  } else {
    bannerCarencia.classList.add('hidden');
  }

  // Se não houver vacas em lactação (ex: Modo Uso Real vazio), exibe orientação clara
  if (vacasLactacao.length === 0) {
    formOrdenha.classList.add('hidden');
    avisoSemVacas.classList.remove('hidden');
  } else {
    formOrdenha.classList.remove('hidden');
    avisoSemVacas.classList.add('hidden');

    const valorAnterior = select.value;
    select.innerHTML = vacasLactacao.map(v => {
      const tagCarencia = v.carencia ? ' [⚠️ CARÊNCIA - NÃO MISTURAR]' : '';
      return `<option value="${v.id}">#${v.brinco} — ${v.nome} (${v.raca})${tagCarencia}</option>`;
    }).join('');

    if (valorAnterior && vacasLactacao.some(v => String(v.id) === String(valorAnterior))) {
      select.value = valorAnterior;
    }

    verificarVacaSelecionadaOrdenha();
  }

  const historico = document.getElementById('historico-ordenhas-hoje');
  if (estado.ordenhasHoje.length === 0) {
    historico.innerHTML = `<p class="text-sm text-agro-muted py-2">Nenhuma ordenha lançada hoje.</p>`;
  } else {
    historico.innerHTML = [...estado.ordenhasHoje].reverse().map(o => `
      <div class="py-3 flex items-center justify-between">
        <div>
          <p class="font-extrabold text-agro-ink text-base">${o.animalNome}</p>
          <span class="text-xs font-bold text-agro-muted">${o.turno} • às ${o.hora}</span>
        </div>
        <span class="text-lg font-black text-agro-dark bg-agro-light px-3 py-1 rounded-lg">
          +${Number(o.litros).toFixed(1)} L
        </span>
      </div>
    `).join('');
  }
}

function verificarVacaSelecionadaOrdenha() {
  const animalId = Number(document.getElementById('select-vaca-ordenha').value);
  const animal = estado.animais.find(a => a.id === animalId);
  const alertaBloqueio = document.getElementById('alerta-bloqueio-vaca');
  const btnSalvar = document.getElementById('btn-salvar-ordenha');

  if (animal && animal.carencia) {
    alertaBloqueio.classList.remove('hidden');
    btnSalvar.disabled = true;
    btnSalvar.className = 'w-full h-16 bg-gray-400 text-gray-800 font-black text-lg rounded-xl cursor-not-allowed';
    btnSalvar.textContent = '🚫 BLOQUEADO (LEITE EM CARÊNCIA)';
  } else {
    alertaBloqueio.classList.add('hidden');
    btnSalvar.disabled = false;
    btnSalvar.className = 'w-full h-16 bg-agro-primary hover:bg-agro-dark active:scale-98 text-white font-black text-xl rounded-xl shadow-lg transition';
    btnSalvar.textContent = '✓ SALVAR PRODUÇÃO';
  }
}

function irParaOrdenha(animalId) {
  mudarAba('ordenha');
  document.getElementById('select-vaca-ordenha').value = animalId;
  verificarVacaSelecionadaOrdenha();
  document.getElementById('input-litros').focus();
}

function selecionarTurno(turno) {
  document.getElementById('input-turno').value = turno;
  const btnManha = document.getElementById('btn-turno-manha');
  const btnTarde = document.getElementById('btn-turno-tarde');

  if (turno === 'Manhã') {
    btnManha.className = 'h-14 rounded-xl border-2 border-agro-dark bg-agro-dark text-white font-extrabold text-lg flex items-center justify-center gap-2 transition';
    btnTarde.className = 'h-14 rounded-xl border-2 border-gray-400 bg-white text-agro-ink font-extrabold text-lg flex items-center justify-center gap-2 transition';
  } else {
    btnTarde.className = 'h-14 rounded-xl border-2 border-agro-dark bg-agro-dark text-white font-extrabold text-lg flex items-center justify-center gap-2 transition';
    btnManha.className = 'h-14 rounded-xl border-2 border-gray-400 bg-white text-agro-ink font-extrabold text-lg flex items-center justify-center gap-2 transition';
  }
}

function somarLitros(valor) {
  const input = document.getElementById('input-litros');
  const atual = parseFloat(input.value) || 0;
  input.value = (atual + valor).toFixed(1);
}

function salvarOrdenha(e) {
  e.preventDefault();
  const animalId = Number(document.getElementById('select-vaca-ordenha').value);
  const animal = estado.animais.find(a => a.id === animalId);

  if (!animal || animal.carencia) {
    mostrarToast('🚫 Vaca em carência! Leite não pode ir para o tanque.');
    return;
  }

  const turno = document.getElementById('input-turno').value;
  const litros = parseFloat(document.getElementById('input-litros').value);

  if (!litros || litros <= 0) return;

  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  estado.ordenhasHoje.push({
    id: Date.now(),
    animalId,
    animalNome: `${animal.nome} (#${animal.brinco})`,
    turno,
    litros,
    hora
  });

  salvarDadosAtivos(estado);
  document.getElementById('input-litros').value = '';
  renderizarTudo();
  mostrarToast(`✓ ${litros.toFixed(1)}L salvos para ${animal.nome}!`);
}

// =========================================================================
// MANEJO SANITÁRIO E REPRODUTIVO
// =========================================================================

function renderizarManejo() {
  const pendentes = estado.manejo.filter(t => !t.concluido);
  const concluidos = estado.manejo.filter(t => t.concluido);

  const listaPendente = document.getElementById('lista-manejo-pendente');
  if (pendentes.length === 0) {
    listaPendente.innerHTML = `
      <div class="bg-white p-6 rounded-2xl border-2 border-gray-300 text-center">
        <p class="text-lg font-extrabold text-agro-dark">Tudo em dia no manejo!</p>
        <p class="text-sm text-agro-muted mt-1">Nenhuma tarefa pendente no momento.</p>
      </div>
    `;
  } else {
    listaPendente.innerHTML = pendentes.map(t => `
      <div class="bg-white p-4 rounded-2xl border-2 ${t.urgente ? 'border-amber-400' : 'border-gray-300'} shadow-sm space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-black uppercase px-2.5 py-1 rounded-md ${t.urgente ? 'bg-amber-100 text-amber-900' : 'bg-gray-200 text-agro-ink'}">
            ${t.tipo}
          </span>
          <span class="text-xs font-extrabold text-agro-muted">📅 ${t.data}</span>
        </div>
        <p class="text-lg font-extrabold text-agro-ink leading-snug">${t.titulo}</p>
        <button onclick="concluirTarefa(${t.id})"
          class="w-full h-12 bg-agro-primary hover:bg-agro-dark active:scale-98 text-white font-extrabold text-base rounded-xl shadow transition">
          ✓ Marcar como Concluído
        </button>
      </div>
    `).join('');
  }

  const listaConcluido = document.getElementById('lista-manejo-concluido');
  listaConcluido.innerHTML = concluidos.map(t => `
    <div class="bg-white p-3.5 rounded-xl border border-gray-300 flex items-center justify-between">
      <div>
        <p class="text-sm font-bold text-agro-muted line-through">${t.titulo}</p>
        <span class="text-xs text-green-700 font-bold">✓ Concluído</span>
      </div>
      <button onclick="reabrirTarefa(${t.id})" class="text-xs font-bold text-agro-muted underline px-2 py-1">
        Desfazer
      </button>
    </div>
  `).join('');
}

function concluirTarefa(id) {
  const tarefa = estado.manejo.find(t => t.id === id);
  if (tarefa) {
    tarefa.concluido = true;
    salvarDadosAtivos(estado);
    renderizarTudo();
    mostrarToast('✓ Tarefa marcada como concluída!');
  }
}

function reabrirTarefa(id) {
  const tarefa = estado.manejo.find(t => t.id === id);
  if (tarefa) {
    tarefa.concluido = false;
    salvarDadosAtivos(estado);
    renderizarTudo();
  }
}

function abrirModalNovaTarefa() {
  document.getElementById('modal-nova-tarefa').classList.remove('hidden');
}

function salvarNovaTarefa(e) {
  e.preventDefault();
  const tipo = document.getElementById('nova-tarefa-tipo').value;
  const titulo = document.getElementById('nova-tarefa-titulo').value.trim();
  const data = document.getElementById('nova-tarefa-data').value.trim();

  estado.manejo.unshift({
    id: Date.now(),
    tipo,
    titulo,
    data,
    urgente: true,
    concluido: false
  });

  salvarDadosAtivos(estado);
  fecharModal('modal-nova-tarefa');
  e.target.reset();
  renderizarTudo();
  mostrarToast('✓ Lembrete adicionado à agenda!');
}

// =========================================================================
// INICIALIZAÇÃO GERAL DO APLICATIVO
// =========================================================================

function renderizarTudo() {
  atualizarIndicadorModo();
  renderizarDashboard();
  renderizarRebanho();
  renderizarControleLeiteiro();
  renderizarManejo();
}

renderizarTudo();