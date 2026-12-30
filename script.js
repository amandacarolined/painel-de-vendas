const pegar = (id) => document.getElementById(id);
const NOMES_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const QUANTOS = 5; // produtos mostrados antes de "Ver todos"

// O que a pessoa escolheu na tela (null = tudo).
const filtro = { mes: null, categoria: null };
let verTodos = false;

// Junta cada venda com o seu produto, como o JOIN do SQL.
const vendas = VENDAS.map(([idProduto, data, quantidade, preco]) => ({
  produto: PRODUTOS.find((p) => p.id === idProduto),
  data,
  mes: data.slice(0, 7),
  quantidade,
  valor: quantidade * preco,
}));
const MESES = [...new Set(vendas.map((v) => v.mes))].sort();
const CATEGORIAS = [...new Set(PRODUTOS.map((p) => p.categoria))];

/* ---------- Contas ---------- */

const somar = (lista, campo) => lista.reduce((total, item) => total + item[campo], 0);
const nomeDoMes = (mes) => NOMES_MESES[Number(mes.slice(5)) - 1];
const reais = (valor, casas = 2) => (
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas })
);

function filtrar({ mes, categoria }) {
  return vendas.filter((v) => (!mes || v.mes === mes) && (!categoria || v.produto.categoria === categoria));
}

// Data de 90 dias antes da data de referência.
function limite90Dias() {
  const data = new Date(`${HOJE}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() - 90);
  return data.toISOString().slice(0, 10);
}

/* ---------- Tela ---------- */

function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function criarTrilho(parte) {
  const trilho = criar('span', 'trilho');
  const barra = criar('i');
  barra.style.width = `${parte * 100}%`;
  trilho.append(barra);
  return trilho;
}

function mostrarResumo() {
  const lista = filtrar(filtro);
  const total = somar(lista, 'valor');
  const meses = MESES.map((mes) => ({ mes, valor: somar(filtrar({ ...filtro, mes }), 'valor') }));

  const quando = filtro.mes ? `${nomeDoMes(filtro.mes)} de 2026` : `${nomeDoMes(MESES[0])} a ${nomeDoMes(MESES.at(-1))} de 2026`;
  pegar('periodo').textContent = `${filtro.categoria ?? 'Todas as categorias'}, ${quando}`;
  pegar('total').textContent = reais(total);
  pegar('quantidade').textContent = lista.length;
  pegar('media').textContent = lista.length ? reais(total / lista.length) : 'sem vendas';

  let destaque;
  if (!filtro.mes) {
    const melhor = meses.reduce((a, b) => (b.valor > a.valor ? b : a));
    destaque = `Melhor mês: ${nomeDoMes(melhor.mes)}, com ${reais(melhor.valor)}`;
  } else {
    const anterior = meses[MESES.indexOf(filtro.mes) - 1];
    if (!anterior || !anterior.valor) destaque = 'Sem mês anterior para comparar';
    else {
      const mudanca = Math.round((total / anterior.valor - 1) * 100);
      const nome = nomeDoMes(anterior.mes);
      destaque = mudanca === 0 ? `Igual a ${nome}` : `${Math.abs(mudanca)}% ${mudanca > 0 ? 'a mais' : 'a menos'} que em ${nome}`;
    }
  }
  pegar('destaque').textContent = destaque;
}

function mostrarMeses() {
  const dados = MESES.map((mes) => ({ mes, valor: somar(filtrar({ ...filtro, mes }), 'valor') }));
  const maior = Math.max(...dados.map((d) => d.valor), 1);
  dados.forEach(({ mes, valor }, i) => {
    const botao = pegar('meses').children[i];
    const escolhido = filtro.mes === mes;
    botao.className = `mes ${escolhido ? 'escolhido' : filtro.mes ? 'apagado' : ''}`;
    botao.setAttribute('aria-pressed', escolhido);
    botao.setAttribute('aria-label', `${nomeDoMes(mes)}: ${reais(valor)}`);
    botao.title = `${nomeDoMes(mes)}: ${reais(valor)}`;
    botao.children[0].textContent = Math.round(valor).toLocaleString('pt-BR');
    botao.children[1].style.height = `${(valor / maior) * 72}%`;
  });
}

function mostrarCategorias() {
  const dados = CATEGORIAS.map((categoria) => ({ categoria, valor: somar(filtrar({ mes: filtro.mes, categoria }), 'valor') }))
    .sort((a, b) => b.valor - a.valor);
  const total = somar(dados, 'valor') || 1;
  pegar('categorias').replaceChildren(...dados.map(({ categoria, valor }) => {
    const escolhida = filtro.categoria === categoria;
    const linha = criar('button', `linha ${escolhida ? 'escolhido' : filtro.categoria ? 'apagado' : ''}`);
    linha.type = 'button';
    linha.dataset.categoria = categoria;
    linha.setAttribute('aria-pressed', escolhida);
    linha.append(
      criar('span', '', `${categoria}, ${Math.round((valor / total) * 100)}%`),
      criar('b', '', reais(valor)),
      criarTrilho(valor / (dados[0].valor || 1)),
    );
    linha.addEventListener('click', () => {
      filtro.categoria = escolhida ? null : categoria;
      mostrarTudo();
      document.querySelector(`[data-categoria="${categoria}"]`).focus();
    });
    return linha;
  }));
}

function mostrarProdutos() {
  const lista = filtrar(filtro);
  const dados = PRODUTOS.map((produto) => {
    const dele = lista.filter((v) => v.produto === produto);
    return { produto, itens: somar(dele, 'quantidade'), valor: somar(dele, 'valor') };
  }).filter((d) => d.itens).sort((a, b) => b.valor - a.valor);

  pegar('produtos').replaceChildren(...dados.slice(0, verTodos ? undefined : QUANTOS).map(({ produto, itens, valor }) => {
    const linha = criar('li', 'linha');
    const nome = criar('span', '', `${produto.nome} `);
    nome.append(criar('small', '', `${itens} ${itens === 1 ? 'item' : 'itens'}`));
    linha.append(nome, criar('b', '', reais(valor)), criarTrilho(valor / dados[0].valor));
    return linha;
  }));
  if (!dados.length) pegar('produtos').append(criar('li', 'sem-dados', 'Nenhuma venda com esse filtro.'));

  const botao = pegar('todos');
  botao.hidden = dados.length <= QUANTOS;
  botao.textContent = verTodos ? 'Ver menos' : `Ver todos os ${dados.length}`;
  botao.setAttribute('aria-expanded', verTodos);
}

function mostrarEstoque() {
  const limite = limite90Dias();
  const dados = PRODUTOS.filter((p) => !filtro.categoria || p.categoria === filtro.categoria).map((produto) => {
    const dele = vendas.filter((v) => v.produto === produto);
    return {
      ...produto,
      ultima: dele.map((v) => v.data).sort().at(-1),
      vendidos: somar(dele.filter((v) => v.data >= limite), 'quantidade'),
      valorParado: produto.estoque * produto.preco,
    };
  });

  const preencher = (id, itens, detalhe, destaque) => {
    pegar(id).replaceChildren(...itens.map((p) => {
      const item = criar('li');
      const texto = criar('div', '', p.nome);
      texto.append(criar('span', '', detalhe(p)));
      item.append(texto, criar('b', '', destaque(p)));
      return item;
    }));
    if (!itens.length) pegar(id).append(criar('li', '', 'Nada nesta categoria.'));
  };

  preencher(
    'faltar',
    dados.filter((p) => p.estoque < p.vendidos).sort((a, b) => b.vendidos - a.vendidos),
    (p) => `${p.vendidos} vendidos`,
    (p) => `${p.estoque} em estoque`,
  );
  const parados = dados.filter((p) => !p.ultima || p.ultima < limite).sort((a, b) => b.valorParado - a.valorParado);
  preencher(
    'parado',
    parados,
    (p) => (p.ultima ? `Última venda em ${p.ultima.split('-').reverse().join('/')}` : 'Nunca vendeu'),
    (p) => reais(p.valorParado),
  );
  pegar('total-parado').textContent = `${reais(somar(parados, 'valorParado'))} em produtos sem saída.`;
}

function mostrarTudo() {
  mostrarResumo();
  mostrarMeses();
  mostrarCategorias();
  mostrarProdutos();
  mostrarEstoque();
  const ativos = [filtro.categoria, filtro.mes && nomeDoMes(filtro.mes)].filter(Boolean);
  pegar('limpar').hidden = !ativos.length;
  pegar('limpar').textContent = `Limpar filtro: ${ativos.join(' e ')}`;
}

/* ---------- Início ---------- */

pegar('meses').append(...MESES.map((mes) => {
  const botao = criar('button', 'mes');
  botao.type = 'button';
  botao.append(criar('b'), criar('i'), criar('span', 'nome', nomeDoMes(mes).slice(0, 3)));
  botao.addEventListener('click', () => {
    filtro.mes = filtro.mes === mes ? null : mes;
    mostrarTudo();
  });
  return botao;
}));
pegar('limpar').addEventListener('click', () => {
  filtro.mes = null;
  filtro.categoria = null;
  mostrarTudo();
});
pegar('todos').addEventListener('click', () => {
  verTodos = !verTodos;
  mostrarProdutos();
});
mostrarTudo();
