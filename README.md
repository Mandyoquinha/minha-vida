# Minha Vida — simulador de vida

Um simulador de vida em estilo BitLife, mas mais detalhado e com escolhas que pesam:
nascendo em um país e uma família aleatórios, você envelhece um ano por clique e cada
ano traz contas, oportunidades, pessoas e consequências.

**🔞 Conteúdo para maiores de 18.** O jogo trata drogas, bebida, saúde mental
(depressão, ansiedade, burnout, dependência) e identidade de gênero com realismo e
responsabilidade. **Não existe doença física** — o que derruba você é a barra de Saúde
(corpo, energia e preparo físico), a idade, as crises e os riscos que você mesmo
escolheu. As mortes possíveis são velhice, corpo no limite, acidente, crime e crise.
Eventos sensíveis nunca detalham métodos de suicídio e sempre colocam ajuda na mesa
(no mundo real: CVV 188, gratuito, 24h).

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
| `57-events-mente.js` | Saúde mental, substâncias, crise, sexualidade e identidade de gênero |
| `58-events-varios.js` | Eventos de variedade (riqueza, país, traços) e momentos do narrador local |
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
- **Cada país tem sua moeda.** O jogo guarda tudo numa unidade base e converte para o
  real da vida: R$, €, US$, ¥, MX$, ₦ ou ₩ (yen e won sem casas decimais).
- **Dinheiro dos pais a partir dos 6 anos.** O valor pedido respeita a idade (mesada de
  R$5–R$10 para pequenos) e a riqueza da família. Menores de 18 também podem pedir para
  os pais pagarem aulas e cursos — e nem sempre aceitam.
- **Escolinha de verdade.** Da infância à adolescência, a escola tem rotina própria:
  o que acontece no ano, o que a professora fez e o que **você** escolheu fazer lá.
- **Crimes por idade.** Travessuras leves (doce, correspondência, brinquedo) a partir dos
  10 anos, golpes de adolescente aos 14 e crime de adulto só depois dos 18. Ser pego
  criança chama os pais; menor leva medida socioeducativa; adulto vai para cadeia.
- **Aparência e fertilidade na criação.** Você escolhe (ou sorteia) a beleza e a
  fertilidade do personagem — e ambas afetam encontros, fama e a chegada de filhos
  (incluindo adoção e fertilização in vitro em casais do mesmo sexo).
- **Personalidade que joga.** Tímido, rebelde, carismático, competitivo e outros traços
  mudam conversas, riscos, crimes e a reação da família.
- **Saúde mental e identidade.** Depressão, ansiedade, dependência química e identidade
  de gênero têm eventos com tratamento, recaída e acolhimento — sem julgamento e sem
  detalhar métodos.
- **Narrador de IA (opcional).** O jogo é 100% offline com narrador local; em
  🌐 Outros → Narrador você pode colar sua própria chave de API (fica só no seu
  aparelho, nunca no código) para momentos extras escritos por uma IA.

## Licença

Projeto pessoal, feito como exercício de design e código.
