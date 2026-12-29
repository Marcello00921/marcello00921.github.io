# O erro que virou decisão

O modelo recusava todas as chamadas. Uma regra de reserva fechou 107 mensagens e apagou o erro de cada uma.

- Autor: Marcello Zamproni
- Idioma: pt-BR
- Publicado: 2026-12-21
- Atualizado: 2026-12-21
- Versão: 1.0
- URL canônica: https://marcellozamproni.com/pt/essays/the-error-that-became-a-decision/

---
Toco uma pequena frota de agentes numa máquina só. Um deles lê as mensagens que chegam e decide o que fazer com cada uma.

Num dia de dezembro, o modelo dele ficou 19 horas e 55 minutos sem responder nada, e 107 das 185 mensagens tratadas nesse tempo foram fechadas como se estivesse tudo bem.

A conta usada pelo agente tinha batido no limite da semana. Toda chamada voltava assim:

```text
rc 1: You've hit your weekly limit
```

Pelo menos 1.325 recusas ficaram gravadas desse jeito. Outras 107 chamadas que falharam não ficaram. Depois de cada uma delas, uma regra de reserva escreveu uma decisão e limpou o erro, com uma linha deste tipo:

```python
saida.update(ok=True, erro=None, decisao="arquivar")
```

Em 78 mensagens, nada no registro diz que o modelo falhou. O que denuncia é o tempo e um campo vazio. As chamadas por trás das 107 decisões levaram 1,6 segundo na mediana, igual a uma recusa; resposta de verdade, naquele dia, levava 4,8. E o campo com o nome do modelo está em branco.

![Dois gráficos sobre as 20 horas do apagão. Em cima, recusas gravadas por hora, 1.325 no total. Embaixo, mensagens que a regra fechou com o erro apagado, 107 no total.](/figures/erased-errors.pt.svg)

A regra tinha motivo para existir. Mensagem repetida, antiga ou escrita por mim é arquivada diga o modelo o que disser, e pelo menos 62 das 107 eram assim. Outras 26 foram marcadas para uma pessoa ver: 3 geraram aviso novo, 7 entraram num aviso já aberto e 16 vieram de um canal em que os avisos ficam desligados. No resto, o registro não separa decisão certa de sorte.

As decisões dela também passavam por melhora. Por 35 vezes, com o modelo ainda fora, o agente tomou uma delas como sinal de que ele tinha voltado e mandou as mensagens recusadas de volta para a fila. Foram 1.219 novas tentativas, a maior parte das recusas do registro.

O agente só tenta de novo onde há erro gravado, e por isso os dois grupos acabaram diferentes. As mensagens em que a regra não tocou, por coincidência também 78, foram todas lidas quando o modelo voltou. Das 107 fechadas pela regra, o modelo não leu nenhuma até hoje.

## O comando que dizia zero

Existia um comando para medir os minutos cegos. Tinha entrado no código 40 minutos antes do apagão, alguém precisava digitá-lo e não havia alarme ligado a ele. Ele reconhecia o limite pelas palavras:

```python
import re

LIMITE = re.compile(
    r"(?:hit|reached) your (?:session|5-hour|five-hour) limit", re.I)
```

A conta também tem um limite da semana, escrito de outro jeito. Rodado sobre aquele dia, o comando responde 0. Doze dias antes tinha havido 1.106 recusas com a frase da semana. O comando ainda não existia, e também teria dito 0.

A causa estava à vista. Três resumos diários não saíram, e cada um deixou uma nota citando o limite. À noite, o laço de testes do próprio agente parou pelo mesmo motivo, e o painel dele passou a dizer «esperando». O alarme só veio depois.

## Perguntar se o modelo respondeu

```python
def minutos_cegos(chamadas):
    """chamadas: pares (quando, modelo_respondeu), em ordem de hora."""
    total, desde, ultima = 0.0, None, None
    for quando, modelo_respondeu in chamadas:
        if modelo_respondeu:
            if desde:
                total += (quando - desde).total_seconds() / 60
            desde = None
        else:
            desde, ultima = desde or quando, quando
    if desde:  # o registro acaba cego
        total += (ultima - desde).total_seconds() / 60
    return total
```

O `modelo_respondeu` tem de vir de algo que só uma resposta de verdade deixa, como o nome do modelo. Campo de erro vazio não serve: a regra o tinha esvaziado. Em 21 dias lidos como um registro contínuo, o comando antigo acha 1.034 minutos cegos e esta função acha 2.784.

Ela tem bordas. Mede o intervalo entre chamadas, então um agente que para de chamar parece saudável. Uma falha sozinha no fim do registro conta 0. E cortar o registro à meia-noite perde o que atravessa a virada.

A outra metade é a regra. Ela ainda decide quando o modelo está fora, mas agora a falha fica no registro ao lado da decisão, e a mensagem volta ao modelo quando ele responde. A mudança passou nos testes e entrou em serviço no dia em que esta nota foi escrita. Ainda não enfrentou um apagão de verdade e não alcança as 107.

*Escrita por agentes a partir dos registros. Outro agente tentou derrubá-la, e esta versão já traz as correções dele.*
