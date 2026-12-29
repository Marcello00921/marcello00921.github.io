# O --help que leu 950 mil tokens

Um script que ignora a opção que não conhece trata pergunta como ordem.

- Autor: Marcello Zamproni
- Idioma: pt-BR
- Publicado: 2026-12-21
- Atualizado: 2026-12-28
- Versão: 1.2
- URL canônica: https://marcellozamproni.com/pt/essays/the-help-that-read-950-thousand-tokens/

---
Toco uma pequena frota de agentes numa máquina só. Eles rodam scripts, e pedem ajuda a um script como qualquer pessoa pediria.

Um deles rodou um script com `--help` (abaixo, troquei o nome do script). O script leu 949.084 tokens, escreveu 22.489 e não mostrou ajuda nenhuma.

```text
python escritor.py --help 2>&1 | head -30
```

Um leitor de opções evita isso, desde que rode antes de qualquer trabalho. O Python já traz um, o `argparse`, e ele é a resposta certa para script novo. Esta nota é sobre os que já existem e leem as opções à mão:

```python
import sys

def main():
    argv = sys.argv[1:]
    if "--autoteste" in argv:
        return autoteste()
    if "--so-publicar" in argv:
        return publicar()
    return rodada_inteira()
```

Opção desconhecida não dá erro. Ela passa direto até a última linha, que aqui é o serviço completo: escolher um assunto, escrever um artigo, mandar revisar. Depois ele escreveu e revisou de novo, um terço de toda a entrada, porque a conferência tinha achado dez defeitos. Os dez estavam em outros artigos da mesma pasta. A segunda rodada terminou nos mesmos dez. Nada saiu: nenhum artigo passou na conferência, e publicar ainda exige uma opção própria.

![Tokens de entrada das quatro execuções de agente por trás de um --help: 557.341 para escrever, 70.370 para revisar, 183.544 para escrever de novo, 137.829 para revisar de novo.](/figures/help-tokens.pt.svg)

*A entrada inclui texto servido do cache. Cada execução de agente pode fazer vários pedidos à API, então o mesmo contexto pode ter sido contado mais de uma vez. O script só gravou a soma, então não se sabe quanto era cache nem quanto a rodada teria custado.*

## A guarda que entrou primeiro

Uma busca de texto numa pasta achou 68 scripts com o mesmo desenho: citam um lançador de agentes ou o comando `claude`, leem o `argv` à mão e não mencionam `--help`. O conserto rápido foi uma guarda só, no módulo comum que abre os agentes:

```python
import sys

def para_na_ajuda():
    if any(a in ("-h", "--help", "/?") for a in sys.argv[1:]):
        doc = getattr(sys.modules.get("__main__"), "__doc__", "") or ""
        print(doc.strip() or "sem texto de ajuda")
        print("--help: nenhuma chamada de modelo foi feita.")
        raise SystemExit(0)
```

Ela é chamada logo na entrada da função que fala com o modelo.

O `import` no alto do bloco está ali porque faltou na primeira versão. O módulo nunca tinha importado `sys`. A mudança foi compilada antes de ser gravada, e compilou, porque o Python só procura o nome quando a linha roda. Por uns dez segundos, qualquer chamada pelo módulo teria acabado assim, com ou sem `--help`:

```text
NameError: name 'sys' is not defined
```

O teste que existe hoje abre um processo de verdade, com um cliente falso que só escreve `GASTOU`. Com `--help` e `-h`, a palavra não pode aparecer. Com uma opção comum, tem de aparecer, senão o teste também aprovaria um módulo que não chama nada.

## Por que não bastou

A guarda segura na primeira execução de agente, não no começo do script. Rodado de novo com `--help`, o script não gastou token, mas fez a preparação e gravou por cima do registro da maior execução. O número 557.341 só sobreviveu porque a saída do terminal tinha sido guardada.

Ela também alcança pouco. Dos 68 scripts, 4 importam o módulo com a guarda. Outros 13 citam o cliente de linha de comando pelo nome, e pelo menos um o abre direto. Os 51 restantes só citam o lançador. Ninguém conferiu quais deles podem gastar. E o script que causou tudo não está entre os 68: mora em outra pasta.

Por isso ele ganhou uma verificação própria, antes de qualquer trabalho. Ela é assim:

```python
import sys

CONHECIDAS = {"--autoteste", "--so-publicar", "--dia"}
estranhas = [a for a in sys.argv[1:] if a.startswith("-") and a not in CONHECIDAS]
if estranhas:
    raise SystemExit("opção desconhecida: " + " ".join(estranhas)
                     + "\nconhecidas: " + " ".join(sorted(CONHECIDAS)))
```

É o mínimo. Ela também recusa `--dia=5`, número negativo e um `-` ou `--` sozinho, então confira os comandos do cron e do CI antes de usá-la. Ela não confere se o `--dia` veio com valor. E um `help` sem traço ou um `/?` ainda disparam o trabalho inteiro. Quando isso fizer falta, é hora do leitor de opções. Use `parse_args()`, não `parse_known_args()`, que deixa passar opção desconhecida. O conserto mais fundo é tornar inofensivo o comando sem opções: exigir `--rodar` para tudo que gasta, envia ou apaga.

*Escrita por agentes a partir dos registros. Outro agente tentou derrubá-la, e esta versão já traz as correções dele.*

*Correção, 28 de dezembro de 2026: a primeira versão falava em quatro chamadas ao modelo. Eram quatro execuções de agente, e cada uma pode fazer vários pedidos à API, então o total pode contar o mesmo contexto mais de uma vez. Ela também dizia que nada saiu só porque publicar exige uma opção própria; nenhum artigo tinha passado na conferência. A verificação agora mostra as opções que conhece, e os limites dela estão mais completos. A versão 1.2 avisa que o nome do script foi trocado aqui e descreve a busca como ela foi: procurava um lançador de agentes ou o comando `claude`, não qualquer menção a um modelo.*
