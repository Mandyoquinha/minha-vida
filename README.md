# Minha Vida — simulador de vida

Um simulador de vida em estilo BitLife, mas mais detalhado e com escolhas que pesam:
nascendo em um país e uma família aleatórios, você envelhece um ano por clique e cada
ano traz contas, oportunidades, pessoas e consequências.

**Não existe doença no jogo.** O que derruba você é a barra de Saúde (corpo, energia e
preparo físico), a idade e os riscos que você mesmo escolheu. As mortes possíveis são
velhice, corpo no limite, acidente e crime.

## Jogar

Abra o link publicado abaixo em qualquer navegador (celular ou PC). Não precisa instalar nada.

👉 https://mandyoquinha.github.io/minha-vida/

Funciona igual no celular e no computador: as barras, os painéis e os eventos se adaptam ao
tamanho da tela (inclusive em pé, deitado e em telas pequenas).

Todo o progresso fica salvo no armazenamento do próprio navegador (`localStorage`),
então dá para fechar e voltar depois. As **faixas conquistadas** e o registro de **vidas
anteriores** são permanentes entre uma vida e outra.

## Rodar localmente

Basta abrir `index.html` com dois cliques — o arquivo é autossuficiente, sem dependências
e sem internet.

## Como o projeto é montado

O jogo é escrito em partes numeradas e concatenadas em um único HTML. O arquivo
`00-head.html` abre a tag `<script>` e `99-tail.html` fecha, então a ordem importa:

| Arquivo | Conteúdo |
| --- | --- |
| `00-head.html` | HTML, CSS e o início do bloco de script |
| `10-core.js` | RNG com semente, utilitários, estado, salvamento |
| `15-data-people.js` | Países, famílias, traços, ocupações |
| `20-data-careers.js` | Carreiras, escolas, patromínios, bolsas, crimes, faixas |
| `30-engine-life.js` | Nascimento, ciclo anual, marcos, mortalidade, morte, legado |
| `32-engine-systems.js` | Dinheiro, trabalho, bens, empréstimos, credores |
| `34-events-runner.js` | Fila de eventos do ano e resolução das opções |
| `40-ui.js` | Topo, barras de atributo, feed, abas, sheet, modal de evento |
| `45`–`48-panels-*.js` | Painéis de ocupações, atividades, escola, relações e bens |
| `50`–`56-events-*.js` | Eventos de infância, juventude, vida adulta e consequências |
| `60-screens.js` | Menu, criação de vida, tela de morte, faixas, boot |
| `99-tail.html` | Fecha o `<script>` e o documento |

Para regenerar o jogo depois de editar qualquer parte:

```bash
python build.py
```

O script concatena `0*.html` + `[1-6]*.js` + `9*.html` (em ordem de nome) e grava o
resultado em `index.html` e em `../Minha Vida.html` — os dois conteúdos são iguais; o
segundo é só o arquivo de dois cliques no Desktop.

## Mecânicas principais

- **Seis abas, uma coisa em cada uma.** 💼 Ocupações (emprego, jornada, colegas e prisão),
  🎓 Escola (notas, Encceja, faculdade, técnico e pós), 🎯 Atividades, ❤️ Relações,
  🏠 Bens (comprar, vender e empréstimo) e 🌐 Outros (país, fama, política, faixas,
  vidas anteriores, desafios e ajustes). No celular a barra vira duas fileiras de três.
- **Quatro barras** (0–100): 💪 Saúde, 😄 Felicidade, 🧠 Inteligência e ✨ Aparência. Elas
  abrem e fecham vagas, influenciam casamentos, calculam riscos e definem quanto tempo você vive.
- **Riscos visíveis.** Botões com porcentagem são apostas calculadas a partir dos seus
  atributos. Sem porcentagem, a escolha é só escolha.
- **Escola e carreira.** Notas, vestibular, técnico, faculdade, pós e bolsa determinam
  quais cargos você consegue — e cargos demitem, com consequência.
- **Relacionamentos.** Cada pessoa tem uma barra de proximidade. Quem não recebe atenção
  esfria, some ou vai embora. Namoro, casamento, filhos e traição são estados reais.
- **Dinheiro.** Imóveis valorizam com o ano, veículos desvalorizam. Empréstimo parcela
  todo ano; dívida grande atrai credores que levam seu bem mais valioso.
- **Consequências.** Crime, ficha suja, prisao, demissão e honestidade voltam depois em
  eventos. O jogo guarda o que você fez.
- **Reencarnação.** Ao morrer com filhos, você pode renascer como eles, herdando parte do
  patrimônio e carregando a genealogia.

## Licença

Projeto pessoal, feito como exercício de design e código.
