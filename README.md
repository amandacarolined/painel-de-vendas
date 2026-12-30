# Painel de vendas

Página web que mostra quanto uma loja vendeu, o que mais vende, o que está parado e o que pode faltar no estoque.

![Painel com faturamento por mês, categorias e produtos](tela.png)

> Loja, produtos e vendas são fictícios.

## Problema

Olhar vendas linha por linha em uma planilha não mostra rápido o que precisa de atenção.

## Solução

- Faturamento total, número de vendas e valor médio por venda.
- Gráficos por mês, categoria e produto.
- Filtros: ao tocar em um mês ou categoria, o painel é recalculado.
- Lista do que pode faltar: estoque menor que as vendas dos últimos 90 dias.
- Lista do que está parado há mais de 90 dias, com o valor em estoque.

O filtro de mês não altera as listas de estoque, que mostram a situação em 1º de dezembro de 2026.

## Como executar

Baixe os arquivos e abra o `index.html` no navegador. Não precisa instalar nada.

## Arquivos

- `index.html`: estrutura da página.
- `style.css`: cores e layout.
- `dados.js`: produtos e vendas, os mesmos do projeto `analise-vendas-sql`.
- `script.js`: cálculos, gráficos e filtros.

## Tecnologias

HTML, CSS e JavaScript, sem bibliotecas.

---

Projeto feito por **Amanda**, com apoio de IA (Claude).
