/* =========================================================================
   LEITEFÁCIL — GERENCIAMENTO DE DADOS, MODOS (DEMO vs REAL) E DATAS
   ========================================================================= */

const CHAVES_STORAGE = {
  MODO_ATUAL: 'leitefacil_modo_ativo_v3',     // 'demo' ou 'real'
  DADOS_DEMO: 'leitefacil_base_demo_v3',     // Armazena dados fictícios
  DADOS_REAL: 'leitefacil_base_real_v3',     // Armazena dados reais do zero
  CONFIG_CONTA: 'leitefacil_config_conta_v3' // Nome da propriedade, produtor, preço e meta
};

// Configuração padrão da conta (compartilhada entre os modos)
const CONFIG_PADRAO = {
  nomePropriedade: 'Sítio Santa Luzia',
  nomeProdutor: 'Produtor Rural',
  precoLitro: 2.45,
  metaDiaria: 130
};

/**
 * Retorna a data local no formato YYYY-MM-DD (ex: "2026-11-29")
 * Evita problemas de fuso horário UTC ao virar a noite.
 */
function obterDataLocalISO(deslocamentoDias = 0) {
  const data = new Date();
  data.setDate(data.getDate() + deslocamentoDias);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/**
 * Gera dinamicamente os 6 dias anteriores com base na data real de hoje.
 * Se você abrir o sistema daqui a 1 semana, os dias se ajustam automaticamente.
 */
function gerarHistorico6DiasBase(valoresLitros = [0, 0, 0, 0, 0, 0]) {
  const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const historico = [];

  for (let i = 6; i >= 1; i--) {
    const data = new Date();
    data.setDate(data.getDate() - i);
    const nomeDia = diasSemana[data.getDay()];
    const dataISO = obterDataLocalISO(-i);
    const litros = valoresLitros[6 - i] !== undefined ? valoresLitros[6 - i] : 0;

    historico.push({
      dataISO,
      dia: nomeDia,
      litros
    });
  }
  return historico;
}

/**
 * Retorna o conjunto de dados fictícios completos para demonstração
 */
function criarBaseDemoInicial() {
  return {
    dataReferenciaHoje: obterDataLocalISO(0),
    animais: [
      { id: 1, brinco: '101', nome: 'Mimosa', raca: 'Girolando', status: 'Em lactação', idade: '4 anos', carencia: false, obs: 'Excelente persistência de lactação. Prenhez confirmada (3 meses).' },
      { id: 2, brinco: '102', nome: 'Estrela', raca: 'Holandesa', status: 'Em lactação', idade: '5 anos', carencia: false, obs: 'Alta produção. Atenção à dieta mineral no pós-ordenha.' },
      { id: 3, brinco: '103', nome: 'Boneca', raca: 'Jersey', status: 'Em lactação', idade: '3 anos', carencia: false, obs: 'Leite com alto teor de sólidos e gordura.' },
      { id: 4, brinco: '104', nome: 'Malhada', raca: 'Girolando', status: 'Em lactação', idade: '6 anos', carencia: true, obs: 'Em tratamento de mastite leve (quarto posterior direito). Descartar leite por 4 dias.' },
      { id: 5, brinco: '105', nome: 'Princesa', raca: 'Gir Leiteiro', status: 'Seca', idade: '5 anos', carencia: false, obs: 'Em período seco pré-parto. Piquete maternidade.' },
      { id: 6, brinco: '106', nome: 'Aurora', raca: 'Girolando', status: 'Novilha', idade: '18 meses', carencia: false, obs: 'Apta para primeira inseminação artificial neste ciclo.' },
      { id: 7, brinco: '107', nome: 'Canela', raca: 'Jersey', status: 'Novilha', idade: '14 meses', carencia: false, obs: 'Desenvolvimento corporal dentro da meta.' }
    ],
    ordenhasHoje: [
      { id: 1001, animalId: 1, animalNome: 'Mimosa (#101)', turno: 'Manhã', litros: 16.5, hora: '06:15' },
      { id: 1002, animalId: 2, animalNome: 'Estrela (#102)', turno: 'Manhã', litros: 21.0, hora: '06:28' },
      { id: 1003, animalId: 3, animalNome: 'Boneca (#103)', turno: 'Manhã', litros: 13.5, hora: '06:40' }
    ],
    historicoDias: gerarHistorico6DiasBase([112, 118, 115, 121, 119, 124]),
    manejo: [
      { id: 1, tipo: 'Vacinação', titulo: 'Vacina Febre Aftosa — Todo o Rebanho', data: 'Hoje', urgente: true, concluido: false },
      { id: 2, tipo: 'Parto', titulo: 'Previsão de Parto — Princesa (#105)', data: 'Em 3 dias', urgente: true, concluido: false },
      { id: 3, tipo: 'Inseminação', titulo: 'Observar cio / Inseminar — Aurora (#106)', data: 'Em 5 dias', urgente: false, concluido: false },
      { id: 4, tipo: 'Vacinação', titulo: 'Vermifugação das Novilhas', data: 'Concluído ontem', urgente: false, concluido: true }
    ]
  };
}

/**
 * Retorna uma base 100% limpa para o usuário cadastrar dados reais do zero
 */
function criarBaseRealVazia() {
  return {
    dataReferenciaHoje: obterDataLocalISO(0),
    animais: [],
    ordenhasHoje: [],
    historicoDias: gerarHistorico6DiasBase([0, 0, 0, 0, 0, 0]),
    manejo: []
  };
}

/**
 * Verifica se virou o dia no calendário real:
 * Se os dados salvos forem de um dia anterior, consolida o total de litros
 * no histórico dos últimos 6 dias e zera as ordenhas de "Hoje".
 */
function sincronizarViradaDeDia(baseDados) {
  const hojeISO = obterDataLocalISO(0);

  if (baseDados.dataReferenciaHoje && baseDados.dataReferenciaHoje !== hojeISO) {
    const totalDiaAnterior = (baseDados.ordenhasHoje || []).reduce(
      (acc, item) => acc + Number(item.litros),
      0
    );

    // Mapeia os litros já registrados por dataISO
    const mapaLitros = {};
    (baseDados.historicoDias || []).forEach(d => {
      if (d.dataISO) mapaLitros[d.dataISO] = d.litros;
    });
    mapaLitros[baseDados.dataReferenciaHoje] = totalDiaAnterior;

    // Reconstrói os 6 dias anteriores atualizados para a data de hoje
    const novos6Dias = gerarHistorico6DiasBase([0, 0, 0, 0, 0, 0]).map(diaObj => ({
      ...diaObj,
      litros: mapaLitros[diaObj.dataISO] !== undefined ? mapaLitros[diaObj.dataISO] : 0
    }));

    baseDados.historicoDias = novos6Dias;
    baseDados.ordenhasHoje = [];
    baseDados.dataReferenciaHoje = hojeISO;
  } else if (!baseDados.dataReferenciaHoje) {
    baseDados.dataReferenciaHoje = hojeISO;
  }

  return baseDados;
}

// =========================================================================
// API PÚBLICA DE PERSISTÊNCIA (USADA PELO APP.JS)
// =========================================================================

function obterModoAtivo() {
  return localStorage.getItem(CHAVES_STORAGE.MODO_ATUAL) || 'demo';
}

function obterConfigConta() {
  const salvo = localStorage.getItem(CHAVES_STORAGE.CONFIG_CONTA);
  if (salvo) {
    return { ...CONFIG_PADRAO, ...JSON.parse(salvo) };
  }
  localStorage.setItem(CHAVES_STORAGE.CONFIG_CONTA, JSON.stringify(CONFIG_PADRAO));
  return { ...CONFIG_PADRAO };
}

function salvarConfigConta(novaConfig) {
  localStorage.setItem(CHAVES_STORAGE.CONFIG_CONTA, JSON.stringify(novaConfig));
}

function carregarDadosAtivos() {
  const modo = obterModoAtivo();
  const chave = modo === 'demo' ? CHAVES_STORAGE.DADOS_DEMO : CHAVES_STORAGE.DADOS_REAL;
  const salvo = localStorage.getItem(chave);

  let dados;
  if (salvo) {
    dados = JSON.parse(salvo);
  } else {
    dados = modo === 'demo' ? criarBaseDemoInicial() : criarBaseRealVazia();
  }

  dados = sincronizarViradaDeDia(dados);
  localStorage.setItem(chave, JSON.stringify(dados));
  return dados;
}

function salvarDadosAtivos(dados) {
  const modo = obterModoAtivo();
  const chave = modo === 'demo' ? CHAVES_STORAGE.DADOS_DEMO : CHAVES_STORAGE.DADOS_REAL;
  dados.dataReferenciaHoje = obterDataLocalISO(0);
  localStorage.setItem(chave, JSON.stringify(dados));
}

function definirModoOperacao(novoModo) {
  localStorage.setItem(CHAVES_STORAGE.MODO_ATUAL, novoModo);
  return carregarDadosAtivos();
}

function restaurarBaseDemo() {
  const novaDemo = criarBaseDemoInicial();
  localStorage.setItem(CHAVES_STORAGE.DADOS_DEMO, JSON.stringify(novaDemo));
  return novaDemo;
}