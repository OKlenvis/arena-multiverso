// URL da Superhero API (versão open-source sem necessidade de chave)
const API_URL = 'https://akabab.github.io/superhero-api/api/all.json';

let todosPersonagens = [];
let lutador1 = null;
let lutador2 = null;
let pontuacao = 0;
let personagemQuizAtual = null;

// Elementos do DOM
const gridPersonagens = document.getElementById('grid-personagens');
const statusCarregamento = document.getElementById('status-carregamento');
const campoBusca = document.getElementById('campo-busca');
const filtroEditora = document.getElementById('filtro-editora');

// 1. Chamada principal da API
async function carregarPersonagens() {
  try {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) throw new Error('Erro ao buscar dados da API');

    const dados = await resposta.json();

    // Filtra apenas personagens populares da Marvel e DC para o projeto
    todosPersonagens = dados.filter(
      (p) =>
        p.biography.publisher === 'Marvel Comics' ||
        p.biography.publisher === 'DC Comics'
    );

    statusCarregamento.textContent = `Exibindo ${todosPersonagens.length} personagens disponíveis.`;
    renderizarCards(todosPersonagens.slice(0, 24));
    iniciarRodadaQuiz();
  } catch (erro) {
    statusCarregamento.textContent = 'Falha ao carregar a API. Verifique sua conexão.';
    console.error(erro);
  }
}

// 2. Renderiza os cards na tela
function renderizarCards(lista) {
  gridPersonagens.innerHTML = '';

  lista.forEach((personagem) => {
    const stats = personagem.powerstats;
    const card = document.createElement('article');
    card.className = 'card';

    card.innerHTML = `
      <img src="${personagem.images.md}" alt="${personagem.name}" loading="lazy" />
      <div class="card-corpo">
        <span class="badge-editora">${personagem.biography.publisher}</span>
        <h3>${personagem.name}</h3>
        <div class="stats">
          🧠 Inteligência: ${stats.intelligence} | 💪 Força: ${stats.strength}<br>
          ⚡ Velocidade: ${stats.speed} | 🔥 Poder: ${stats.power}
        </div>
        <button class="btn-duelo">Selecionar para Duelo</button>
      </div>
    `;

    card.querySelector('.btn-duelo').addEventListener('click', () => {
      selecionarParaDuelo(personagem);
    });

    gridPersonagens.appendChild(card);
  });
}

// 3. Busca e filtro por editora
function filtrarPersonagens() {
  const termo = campoBusca.value.toLowerCase().trim();
  const editora = filtroEditora.value;

  const filtrados = todosPersonagens.filter((p) => {
    const bateNome = p.name.toLowerCase().includes(termo);
    const bateEditora = editora === 'todos' || p.biography.publisher === editora;
    return bateNome && bateEditora;
  });

  statusCarregamento.textContent = `${filtrados.length} personagem(ns) encontrado(s).`;
  renderizarCards(filtrados.slice(0, 30));
}

campoBusca.addEventListener('input', filtrarPersonagens);
filtroEditora.addEventListener('change', filtrarPersonagens);

// 4. Lógica da Arena de Duelo
function calcularPoderTotal(p) {
  const s = p.powerstats;
  return s.intelligence + s.strength + s.speed + s.durability + s.power + s.combat;
}

function selecionarParaDuelo(personagem) {
  if (!lutador1 || (lutador1 && lutador2)) {
    lutador1 = personagem;
    lutador2 = null;
  } else if (lutador1.id !== personagem.id) {
    lutador2 = personagem;
  }

  atualizarArena();
}

function atualizarArena() {
  const slot1 = document.getElementById('slot-1');
  const slot2 = document.getElementById('slot-2');
  const resultado = document.getElementById('resultado-duelo');

  if (lutador1) {
    slot1.classList.add('preenchido');
    slot1.innerHTML = `<strong>${lutador1.name}</strong><span>Total: ${calcularPoderTotal(lutador1)} pts</span>`;
  }

  if (lutador2) {
    slot2.classList.add('preenchido');
    slot2.innerHTML = `<strong>${lutador2.name}</strong><span>Total: ${calcularPoderTotal(lutador2)} pts</span>`;

    const total1 = calcularPoderTotal(lutador1);
    const total2 = calcularPoderTotal(lutador2);

    if (total1 > total2) {
      resultado.textContent = `🏆 ${lutador1.name} venceu o duelo (${total1} vs ${total2})!`;
    } else if (total2 > total1) {
      resultado.textContent = `🏆 ${lutador2.name} venceu o duelo (${total2} vs ${total1})!`;
    } else {
      resultado.textContent = `🤝 Empate épico (${total1} pts)!`;
    }
  } else {
    slot2.classList.remove('preenchido');
    slot2.textContent = 'Lutador 2 (vazio)';
    resultado.textContent = '';
  }
}

// 5. Lógica do Quiz Interativo
function iniciarRodadaQuiz() {
  if (todosPersonagens.length < 4) return;

  const imgQuiz = document.getElementById('quiz-img');
  const dicasEl = document.getElementById('quiz-dicas');
  const opcoesEl = document.getElementById('quiz-opcoes');
  const feedbackEl = document.getElementById('quiz-feedback');
  const btnProxima = document.getElementById('btn-proxima');

  imgQuiz.classList.add('silhueta');
  feedbackEl.textContent = '';
  btnProxima.classList.add('oculto');
  opcoesEl.innerHTML = '';

  // Sorteia 4 personagens distintos
  const embaralhados = [...todosPersonagens].sort(() => Math.random() - 0.5);
  const alternativas = embaralhados.slice(0, 4);
  personagemQuizAtual = alternativas[Math.floor(Math.random() * 4)];

  imgQuiz.src = personagemQuizAtual.images.md;
  dicasEl.innerHTML = `
    <strong>Editora:</strong> ${personagemQuizAtual.biography.publisher} |
    <strong>Alinhamento:</strong> ${personagemQuizAtual.biography.alignment === 'good' ? 'Herói' : 'Vilão/Outro'}<br>
    <strong>Força:</strong> ${personagemQuizAtual.powerstats.strength} |
    <strong>Inteligência:</strong> ${personagemQuizAtual.powerstats.intelligence}
  `;

  alternativas.forEach((opcao) => {
    const btn = document.createElement('button');
    btn.className = 'opcao-btn';
    btn.textContent = opcao.name;

    btn.addEventListener('click', () => {
      imgQuiz.classList.remove('silhueta');
      document.querySelectorAll('.opcao-btn').forEach((b) => (b.disabled = true));

      if (opcao.id === personagemQuizAtual.id) {
        btn.classList.add('correta');
        pontuacao += 10;
        document.getElementById('pontuacao').textContent = pontuacao;
        feedbackEl.textContent = `✅ Acertou! É ${personagemQuizAtual.name}!`;
      } else {
        btn.classList.add('errada');
        feedbackEl.textContent = `❌ Errou! Era ${personagemQuizAtual.name}.`;
      }

      btnProxima.classList.remove('oculto');
    });

    opcoesEl.appendChild(btn);
  });
}

document.getElementById('btn-proxima').addEventListener('click', iniciarRodadaQuiz);

// 6. Alternância entre abas
document.querySelectorAll('.aba').forEach((botao) => {
  botao.addEventListener('click', () => {
    document.querySelectorAll('.aba').forEach((b) => b.classList.remove('ativa'));
    document.querySelectorAll('.secao').forEach((s) => s.classList.remove('ativa'));

    botao.classList.add('ativa');
    document.getElementById(`sec-${botao.dataset.aba}`).classList.add('ativa');
  });
});

// Inicia a aplicação
carregarPersonagens();