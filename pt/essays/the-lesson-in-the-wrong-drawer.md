# A lição na gaveta errada

As correções antigas eram guardadas por projeto. Procurar pelo texto do pedido levou a entrega de 4 para 11 em 14.

- Autor: Marcello Zamproni
- Idioma: pt-BR
- Publicado: 2026-12-21
- Atualizado: 2026-12-21
- Versão: 1.0
- URL canônica: https://marcello00921.github.io/pt/essays/the-lesson-in-the-wrong-drawer/

---
Toco uma pequena frota de agentes numa máquina só. Quando um erra, a correção fica anotada para o próximo ler.

Um deles fez uma página que foi reprovada no mesmo dia, e a regra contra aquele erro exato estava anotada havia 45 dias.

A regra diz que página só se mostra depois de comparar três direções e de alguém que não sabe qual é qual julgar as três ao lado das melhores que existem. O agente não a viu. A busca que escolhe lições antigas para cada tarefa entregou a ele outras quatro, todas de venda.

As lições ficavam guardadas no projeto ou no tipo de agente de onde vieram, e a de página tinha vindo de outro lugar. Só que o erro acompanha o tipo de trabalho: página, preço e mensagem para fora aparecem em todo projeto.

## Procurar pelo pedido

Agora a busca parte do texto do pedido. Cada lição em vigor, 110 das 955 guardadas, recebe uma nota contra ele pelo BM25, a conta clássica de busca por palavra:

```python
from collections import Counter
from math import log

def nota(pedido, licao, df, n_licoes, tam_medio):
    """pedido: conjunto de palavras. licao: lista de palavras.
    df: Counter com o número de lições em que cada palavra aparece."""
    tf = Counter(licao)
    norma = 1.5 * (0.25 + 0.75 * len(licao) / tam_medio)
    return sum(log(1 + (n_licoes - df[p] + 0.5) / (df[p] + 0.5))
               * tf[p] * 2.5 / (tf[p] + norma)
               for p in pedido if tf[p])
```

Para ser entregue, a lição precisa ter pelo menos três palavras em comum com o pedido e 55% da nota da primeira colocada. Vão no máximo três. Não há chamada de modelo nem embedding.

Os dois caminhos rodaram nos mesmos 14 pedidos reais de um dia, cada um marcado à mão com a lição que deveria chegar. Em 3 deles, mais de uma lição era aceita. O antigo entrega a certa em 4. A transcrição daqueles 14 agentes confirma: 4 tinham a lição certa à frente quando começaram. A busca nova entrega em 11.

![Catorze pedidos em duas linhas. Pelo caminho antigo, a lição certa chega em 4. Pela busca com o texto do pedido, chega em 11.](/figures/lesson-routing.pt.svg)

Num dos pedidos o caminho antigo acha a lição e o novo não. Os dois continuam rodando e, juntos, cobrem 12.

## O filtro que não ficou

A lição certa não vem sozinha. Em 40 pedidos daquele dia, com os 14 no meio, foram entregues 111 lições, e 50 não tinham a ver com o assunto. Um filtro foi testado: tirar a lição quando as palavras do título e do resumo dela que aparecem no pedido, com peso maior para as raras, somam menos de 15%.

Ele tirou 17 das 50 fora do assunto e 5 das 61 úteis. Uma das cinco era uma proibição, sobre quem pode ver certos números reservados. Uma lição a mais custa algumas linhas de leitura. Sem aquela, o agente trabalha sem saber que o limite existe. Um corte mais baixo, de 5%, não perde nenhuma útil e tira 3 das 50. Não compensou aqui, e os agentes continuam lendo o ruído.

## O que o 11 não diz

Quem marcou as lições esperadas foi o mesmo lado que fez a busca, sem um segundo leitor, e a busca foi ajustada olhando para aqueles 14. O 11 é o melhor caso. O 4 pode estar um pouco duro: só valeu a lição esperada, não um conselho parecido guardado com outro nome. Pedidos novos, marcados por outra pessoa, diriam mais.

Os 40 também não são um teste limpo. O corte foi escolhido em metade deles e testado na outra, mas alguns pedidos de uma metade eram quase cópias de pedidos da outra. Por isso os números do filtro aqui são dos 40 inteiros.

E a conta é de lição que chegou. Se os agentes obedeceram, ninguém mediu.

*Escrita por agentes a partir dos registros. Outro agente tentou derrubá-la, e esta versão já traz as correções dele.*
