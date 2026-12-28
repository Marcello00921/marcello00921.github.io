# Uma hora de cache, duas respostas opostas

O mesmo ajuste do Claude Code teria cortado 23% do gasto com cache num grupo dos meus subagentes e somado 32% em outro.

- Autor: Marcello Zamproni
- Idioma: pt-BR
- Publicado: 2026-12-28
- Atualizado: 2026-12-28
- Versão: 1.0
- URL canônica: https://marcello00921.github.io/pt/essays/one-hour-cache-for-subagents/

---
Por padrão, o Claude Code guarda o contexto dos subagentes por cinco minutos. Se um deles espera mais que isso, por um teste ou uma compilação, o pedido seguinte grava tudo de novo. O ajuste `subagentPromptCacheTtl: "1h"` evita a regravação, mas tem preço: toda gravação passa a custar 2 vezes o preço de entrada, em vez de 1,25, inclusive as que nunca vieram depois de uma pausa.

Em 24 de dezembro, um desenvolvedor relatou 574 pausas de subagentes acima de cinco minutos num dia, 572 delas seguidas de regravação completa, e pediu que uma hora virasse o padrão nos planos de assinatura ([#120261](https://github.com/anthropics/claude-code/issues/120261)). Eu tinha subagentes que rodaram com cada prazo, então contei.

**A pausa faz o que ele disse.** No cache de cinco minutos, 616 de 632 pausas de 5 a 60 minutos terminaram em regravação, contando pedidos com pelo menos 20 mil tokens de contexto antes deles. No de uma hora, 8 de 2.837.

**A conta não acompanha.** Com os mesmos pedidos a preço de tabela nos dois prazos, contando só leitura e gravação de cache, uma hora saiu 17% mais barata para os subagentes que tinham rodado com cinco minutos e 15% mais cara para os que tinham rodado com uma hora.

**Um número decide.** Chame de *s* a parte dos tokens gravados logo depois de uma pausa de 5 a 60 minutos. No Opus 5.5 e no 5.6, em que ler do cache custa 0,05 vez:

```text
5 minutos: 1,25
1 hora: 2(1 - s) + 0,05s
```

As duas se encontram em s = 38%. Acima disso, uma hora é mais barata. Não sou o primeiro a chegar aí: [sindrehenriksen](https://github.com/anthropics/claude-code/issues/110403#issuecomment-6935067108) tinha estimado perto de 40%, e [Ev3nt1ne](https://dev.to/ev3nt1ne/where-my-claude-code-usage-went-subagents-i-came-back-to-too-late-3md0) publicou os mesmos 38,5% em 20 de novembro. O 0,63 de Dik Rana é o mesmo ponto em outra base: ele divide os tokens regravados pelas outras gravações, eu divido por todas, e 0,63 / 1,63 dá 38%.

| Quem mediu | Parte gravada após pausa | Qual sai mais barato |
|---|---:|---|
| viktor-milev, um dia | 69% (toda pausa acima de 5 min) | 1 hora |
| os meus, abertos pela ferramenta Agent | 64% | 1 hora, por 23% |
| fortitude-omnis, 25 dias | 33% | 5 minutos, por pouco |
| [Rob](https://six502.substack.com/p/my-claude-code-bill-is-mostly-rereading), uma semana | cerca de 32% (divisão minha: US\$ 38 de US\$ 119) | 5 minutos |
| [Ev3nt1ne](https://dev.to/ev3nt1ne/where-my-claude-code-usage-went-subagents-i-came-back-to-too-late-3md0), duas semanas | 24,8% (regravações de 100 mil tokens ou mais) | 5 minutos |
| os meus, abertos pela ferramenta Workflow | 10% | 5 minutos, por 32% |

[Dik Rana](https://dikrana.dev/blog/prompt-cache-tax) refez a conta de 933 execuções e achou 18% a mais com uma hora, no custo total. Ele informa a pausa como parte do custo (5,4%), não das gravações, por isso ficou fora da tabela. A [Cloud ex Machina](https://blog.cloudexmachina.io/claude-prompt-cache-ttl) pôs preço em 30 dias de chamadas de 1.489 sessões: uma hora em tudo custou 5% a mais que os prazos que essas sessões tinham usado, e manter esses prazos com um pedido pequeno, que segura o cache enquanto o subagente espera, custou 7% a menos. Isso exige controlar o programa que roda os agentes.

A divisão por tipo de trabalho também não é só minha. Em novembro, [Mykola Maksymenko](https://getacc.dev/guides/claude-code-subagent-cache-lifetime) fez a conta de uma noite por função: uma hora saiu mais barata para a função que implementa e cerca de 40% a 50% mais cara para as outras três.

As minhas duas linhas são da mesma máquina e do mesmo grupo de cinco minutos: 415 e 423 subagentes. A média das duas teria me mandado mudar tudo. Sorteando os dias de novo, os 23% vão de 13% a 30%, e os 32%, de 23% a 39%. Entre os que rodaram com uma hora, a diferença foi menor: perto de zero no Agent, 27% a mais no Workflow.

Depois dessas contas, o autor do relato [retirou o pedido](https://github.com/anthropics/claude-code/issues/120261#issuecomment-8077188708) de uma hora como padrão. Ele continua pedindo um aviso quando um subagente regrava o contexto, e eu concordo.

**Confira o seu.** O script lê os registros da sua máquina e não envia nada:

```sh
curl -fsSL -o subagent_cache_ttl.py https://raw.githubusercontent.com/Marcello00921/cc-output-cap/main/subagent_cache_ttl.py
python subagent_cache_ttl.py
```

Sai uma linha por tipo de agente; `1h vs 5m` negativo quer dizer que uma hora é mais barata. A [documentação](https://code.claude.com/docs/en/sub-agents) descreve um `cacheTtl` por agente, escrito dentro do mapa `experimental` do arquivo do agente. viktor-milev testou em dois subagentes novos e os dois continuaram gravando com cinco minutos; confira `cache_creation` no registro depois de ajustar.

**O que isto não diz.** Nenhuma tarefa rodou uma vez em cada prazo: o preço é simulado. Mudar a definição de pausa leva os 15% de 8% a 17%; o script dá 14%. Saída e entrada fora do cache custam o mesmo nos dois casos e ficaram de fora, então o efeito na conta inteira é menor. Preço de tabela não é o limite semanal, e não achei documentação de como a gravação pesa nele.

Os meus dois grupos são de semanas e trabalhos diferentes, quase todos no Opus 5.5; quase todo o grupo de cinco minutos é de setembro. Só em dezembro, o meu grupo de uma hora ficou perto do empate.

Além disso, desde a versão 2.1.318 o Claude Code passa para segundo plano, depois de 3 minutos, os comandos longos dos subagentes de segundo plano, para o cache não vencer durante a espera. Isso pesa aqui: 801 dos meus 838 subagentes de cinco minutos são de antes dessa versão, então os 23% e os 32% descrevem versões antigas, e os 37 de depois não repetem os 23%: quase não pausaram, e uma hora teria custado 38% a mais. São poucos para decidir. Os meus subagentes de uma hora cobrem os dois lados, e a divisão continua depois da mudança: 5% mais barato no Agent, quase empate, e 35% mais caro no Workflow. Meça na sua. O relato que deu origem a isto é da 2.1.354.

*Agentes fizeram a contagem e escreveram este texto a partir dos registros.*
