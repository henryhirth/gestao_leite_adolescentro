# 🐄 GestãoLeite

**Ferramenta Digital Acessível para Controle Zootécnico, Sanitário e Financeiro na Pecuária Leiteira**

O **GestãoLeite** é um protótipo funcional de aplicação web responsiva (*Mobile-First*) desenvolvida como projeto acadêmico. Inspirado em soluções de gestão do agronegócio, o sistema foi projetado como uma alternativa simples, gratuita e de baixo custo para pequenos e médios produtores rurais gerenciarem seu rebanho e a produção diária de leite diretamente pelo celular.

---

## 🎯 Problema e Proposta de Valor

Muitos pequenos produtores rurais ainda realizam o controle de ordenha, vacinação e partos em cadernos de papel ou dependem de planilhas e aplicativos complexos demais para o dia a dia no curral. O **GestãoLeite** resolve esse gargalo unindo:

- **Ergonomia no Campo (*Mobile-First*):** Botões amplos (mínimo de 48px de altura) e navegação inferior pensados para o uso com uma só mão.
- **Legibilidade sob Luz Solar Direta:** Paleta de alto contraste (verde-floresta profundo, branco puro e cinza-chumbo) com tipografia reforçada.
- **Funcionamento Offline-First:** Persistência local via `localStorage`, permitindo o uso mesmo em propriedades com sinal de internet instável.
- **Segurança Sanitária do Tanque:** Trava visual e operacional para vacas em período de carência (antibiótico/mastite), evitando a contaminação de todo o leite resfriado.

---

## ✨ Funcionalidades Principais

1. **📊 Dashboard Inteligente:**
   - Resumo em tempo real dos litros ordenhados no dia, vacas em lactação e média de produção por animal.
   - Barra de progresso da meta diária da propriedade (editável).
   - Calculadora automática de faturamento estimado (R$/litro pago pelo laticínio) no dia e no acumulado dos últimos 7 dias.
   - Gráfico dinâmico dos últimos 7 dias com virada automática de data.
   - Exportação de relatório formatado para envio rápido via **WhatsApp**.

2. **🐄 Meu Rebanho (Controle Zootécnico):**
   - Cadastro de animais com número de brinco, nome, raça, status (*Em lactação*, *Seca*, *Novilha*) e observações.
   - Busca instantânea por número do brinco ou nome, combinada com filtros rápidos por categoria.
   - Ficha individual completa com interruptor de **Carência / Mastite**.

3. **🥛 Controle Leiteiro (Registro de Ordenha):**
   - Lançamento rápido em 3 passos (Animal, Turno Manhã/Tarde e Litros) com botões de incremento rápido (`+5L`, `+10L`, `+15L`).
   - Bloqueio automático de lançamento para vacas marcadas em carência sanitária.

4. **💉 Manejo Sanitário e Reprodutivo:**
   - Agenda de tarefas pendentes (vacinação, previsão de parto, inseminação e secagem) com baixa rápida em um toque.

5. **🧪 Alternância entre Modo Demonstração e Uso Real:**
   - Permite alternar a qualquer momento entre uma base pré-carregada com dados fictícios (para testes e apresentações) e uma base limpa iniciada do zero, mantendo ambos salvos separadamente.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5 Semântico**
- **CSS3 & Tailwind CSS (via CDN):** Estilização responsiva e utilitária sem necessidade de etapas de compilação (*build*).
- **JavaScript Puro (Vanilla JS):** Lógica de negócio, manipulação dinâmica do DOM, cálculo de datas reais e persistência via `localStorage`.

---

## 📂 Estrutura de Arquivos

```text
gestaoleite/
├── index.html          # Estrutura principal da aplicação e modais
├── css/
│   └── style.css       # Estilos customizados, animações e ajustes de contraste
├── js/
│   ├── storage.js      # Camada de persistência (localStorage), virada de dia e modos Demo/Real
│   └── app.js          # Regras de negócio, cálculos financeiros e renderização das telas
└── README.md           # Documentação do projeto