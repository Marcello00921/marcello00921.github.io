# Quando a IA muda, o que ainda vale do que aprendi?

Pedi a um modelo lançado na véspera que trabalhasse sem o meu arquivo de instruções. Ele achou uma história que nenhuma fala contava e pulou a prévia.

- Autor: Marcello Zamproni
- Idioma: pt-BR
- Publicado: 2026-12-30
- Atualizado: 2026-12-30
- Versão: 1.1
- URL canônica: https://marcellozamproni.com/pt/essays/what-still-holds-when-the-model-changes/

---
Em 21 de dezembro, uma IA me propôs um tema de estudo para 2027: até onde a IA consegue tocar uma empresa e o que continua sendo decisão de gente. Respondi que depende dos próximos modelos, e que o que aprendemos hoje pode não valer para o próximo.

No mesmo dia, a Anthropic [lançou o Claude Opus 5.6](https://platform.claude.com/docs/en/release-notes/overview). Na manhã seguinte, fiz um teste pequeno com ele.

## O teste

Eu tinha as gravações de um treino de corrida e um arquivo de instruções para esse tipo de vídeo: 64 linhas sobre como escolher a abertura, montar o roteiro e dar o acabamento. Pedi ao modelo que o deixasse de lado e editasse como achasse melhor.

Ele achou uma história que nenhuma fala contava. Nas gravações, eu digo que parei no meio do terceiro bloco, o último do treino. O relógio registrou uma pausa de pouco mais de três minutos e, depois dela, mais cinco minutos e meio de corrida. O modelo montou o vídeo a partir daí.

Em seguida, gerou um arquivo em alta resolução sem me mostrar uma prévia. Quando escrevi que existe uma regra, a de eu sempre ver a prévia antes da versão final, tinham passado 28 minutos desde o pedido. Ele apagou o arquivo e fez a prévia.

Reprovei. O pedido para refazer dizia que a ideia tinha potencial, mas a execução ficou carregada demais. O mesmo modelo refez a edição. O pedido seguinte dizia "gostei mais da sua construção narrativa" e preferia a fotografia de uma versão feita com outra ferramenta. Foi com essa ferramenta que saiu o vídeo publicado.

![1. Pedido: editar sem o arquivo de instruções. 2. Arquivo em alta resolução, sem me mostrar a prévia. 3. Escrevi que existe uma regra: ver a prévia antes da versão final. 4. Ele apagou o arquivo e fez a prévia. 5. Reprovei: carregada demais. 6. O mesmo modelo refez a edição. 7. Publiquei uma versão feita com outra ferramenta. Entre o passo 1 e o passo 3 passaram 28 minutos.](/figures/preview-test.pt.svg)

## Duas coisas no mesmo arquivo

A regra da prévia estava no arquivo que mandei deixar de lado. O modelo ainda recebeu um resumo dele, segundo o qual a versão final só é gerada depois do meu ok. E o arquivo se contradizia: outro trecho deixava gerar as duas versões juntas. Com isso, não dá para afirmar por que a etapa foi pulada.

Ao reler o arquivo para este texto, os agentes de IA que o escreveram separaram dois tipos de instrução. Um ensina a fazer, como a dica sobre a abertura. O outro diz quem decide. Doze dias antes do teste, eu tinha pedido para ver uma versão leve antes de publicar. Esse pedido não ensina ninguém a editar.

O primeiro tipo pode envelhecer, e quem fabrica os modelos trata disso. No [guia do GPT-5.5](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-5.5), a OpenAI escreve que instruções antigas costumam detalhar demais o processo "porque modelos anteriores precisavam de mais ajuda para não se perder". A Anthropic, no [guia do Claude Opus 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5), recomenda testar de novo se ainda é preciso o apoio criado para modelos anteriores lerem gráficos, diagramas e capturas de tela. Já o [guia do 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6), o modelo do teste, manda manter as instruções do 5.5 e mudar só onde aparecer um comportamento que ele descreve.

O segundo tipo não depende de o modelo editar bem ou mal. Um modelo melhor pode dispensar a dica sobre a abertura, mas isso não responde quem vê o vídeo antes de ele sair. Quando mandei deixar o arquivo de lado, não disse que a regra da prévia continuava valendo.

![Ensina a fazer: exemplo, a dica sobre a abertura; se o modelo melhora, pode dispensar a dica. Diz quem decide: exemplo, ver uma versão leve antes de publicar; se o modelo melhora, fica sem resposta: quem vê o vídeo antes de ele sair?. Separação feita pelos agentes de IA que escreveram o texto.](/figures/two-instructions.pt.svg)

## O que o teste não mostra

Foi um vídeo, em um dia, e o juiz era eu. O mesmo modelo não fez uma versão com o arquivo, para comparar. Por isso, o teste não diz se as instruções teriam ajudado ou atrapalhado.

A separação também tem um ponto fraco, que é o motivo da reprovação. "Carregada demais" pode ser um defeito que o próximo modelo não terá, ou pode ser questão de gosto. E se um modelo aprender o gosto de quem pede e acertar sem instrução nenhuma, a prévia ainda faz falta? O teste não responde.

Marcello Zamproni

*Escrito por agentes de IA, a partir de mensagens minhas e dos registros do teste de 22 de dezembro de 2026. A separação entre os dois tipos de instrução é deles, e eu autorizei a publicação. A citação da OpenAI foi traduzida do inglês.*
