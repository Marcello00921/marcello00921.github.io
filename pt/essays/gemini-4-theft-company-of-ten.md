# O que o caso do Gemini 4 diz a uma empresa de dez pessoas

O Google diz que copiaram código de dois modelos a partir de um ambiente de teste. Empresa pequena também pode ter ambiente de teste, com outro nome.

- Autor: Marcello Zamproni
- Idioma: pt-BR
- Publicado: 2026-12-29
- Atualizado: 2026-12-29
- Versão: 1.1
- URL canônica: https://marcellozamproni.com/pt/essays/gemini-4-theft-company-of-ten/

---
Nesta terça-feira, o Google informou que alguém invadiu um dos seus ambientes de teste na nuvem, em 24 e 25 de dezembro, e copiou código de versões de dois modelos, o Gemini 4 Hydrogen e o Gemini 4 Carbon. O invasor explorou, [nas palavras da empresa](https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/), "uma vulnerabilidade envolvendo uma credencial de funcionário".

**O que o Google diz.** O ambiente era separado ("standalone", no original) e o acesso do invasor foi bloqueado. A empresa não vê sinal de adulteração dos modelos, de participação de gente de dentro nem de acesso indevido a dados de clientes, de usuários ou de treinamento. Também não viu indício de acesso a outros modelos, inclusive os ainda não lançados. Trabalha com as autoridades para identificar o autor. A controladora, a Alphabet, fez o mesmo relato em [documento à SEC](https://sec.gov/Archives/edgar/data/1652044/000165204426000091/goog-20261224.htm), a CVM americana, no item de incidentes cibernéticos relevantes.

**O que a imprensa acrescenta.** A [Reuters](https://www.nbcnews.com/tech/tech-news/google-says-hacker-stole-code-two-gemini-ai-models-data-breach-rcna616960) registra que o Google não detalhou a extensão do caso nem respondeu aos pedidos de comentário. Para Juan Andres Guerrero-Saade, da empresa de segurança SentinelOne, tudo depende do que "código" quer dizer. Se for o programa que roda o modelo, preocupa pouco. Se forem os pesos, os números que o modelo aprende no treinamento, é "um nível de preocupação completamente diferente".

**O que não é público.** Se os pesos foram levados: [o texto do Google não fala deles](https://thenextweb.com/news/google-gemini-4-code-stolen-hydrogen-carbon-breach). Quem foi. Quanto foi copiado. Qual era a vulnerabilidade. A expressão do Google pode descrever uma senha roubada ou várias outras coisas.

![Uma credencial de funcionário: a vulnerabilidade não foi explicada. Um ambiente de teste na nuvem: separado; invadido em 24 e 25 de dezembro. Cópia de código: versões do Gemini 4 Hydrogen e Carbon. Sem sinal de acesso, diz a empresa: dados de clientes, de usuários ou de treino; outros modelos, inclusive não lançados. O que o texto do Google não diz: se os pesos foram levados; quem foi e quanto foi copiado.](/figures/gemini-path.pt.svg)

Por isso, com o que foi publicado até agora, não dá para afirmar que tudo começou numa conta esquecida ou numa chave que não foi trocada. Num caso mais antigo, a empresa contou mais.

## O caso com os detalhes

Em janeiro de 2024, a [Microsoft revelou](https://www.sec.gov/Archives/edgar/data/789019/000119312524011295/d708866dex991.htm) que invasores tinham entrado em contas de e-mail corporativas, inclusive de altos executivos. Eles começaram por uma conta num ambiente de teste antigo. A conta [não tinha verificação em duas etapas](https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack) e caiu num ataque que testa senhas comuns, feito com poucas tentativas e em poucas contas para não ser notado.

Dali, acharam um aplicativo de teste, também antigo, que ainda tinha acesso elevado ao ambiente corporativo da Microsoft. Foi ele que abriu caminho até as caixas de e-mail.

Os dois passos usaram sobras de teste, e a segunda ainda tinha caminho para dentro da empresa de verdade. O cuidado que um ambiente de teste pede depende do que ele alcança e do que foi copiado para dentro dele.

## Com dez pessoas

Uma empresa de dez pessoas raramente chama alguma coisa de ambiente de teste. Ela pode ter o período de experiência de um sistema de gestão, carregado com a lista real de clientes. Pode ter o site antigo, ainda no ar na hospedagem anterior, a caixa de e-mail de quem saiu em março ou a senha de administrador que a agência recebeu por uma semana.

Cada uma dessas coisas era razoável no dia em que foi criada. O que costuma faltar é uma data para acabar e alguém que perceba se outra pessoa estiver usando.

Ser pequeno ajuda: com dez pessoas, quem cuida do escritório conhece todos os nomes da lista. Um [alerta conjunto](https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-131a) de 2022, publicado pela CISA, a agência americana de cibersegurança, para prestadores de TI e seus clientes, começa por aí: "Identifique e desative contas que não estão mais em uso."

Seria errado dizer que isso teria impedido o ataque ao Google, já que a falha não foi explicada. Mas cuida do tipo de sobra que a Microsoft descreveu.

## Quinze minutos hoje

Você precisa do acesso de administrador do e-mail da empresa e de uma folha de papel. Reserve uns cinco minutos para olhar cada item. Mudar o que aparecer pode levar mais.

![1. A conta de quem já saiu: Lista de usuários do e-mail contra as pessoas de hoje. 2. O aplicativo testado uma vez: Aplicativos ligados à conta principal da empresa. 3. O sistema que nasceu como teste: A senha daquela época ainda abre? Há dado real de cliente lá? Uns cinco minutos para olhar cada uma.](/figures/three-leftovers.pt.svg)

1. **Compare a lista de usuários com as pessoas.** Abra a lista de usuários no painel de administração do e-mail e marque as contas de quem já saiu. Deixe de fora endereços de função, como contato@ e financeiro@, e contas usadas pelo site ou pela impressora. Antes de bloquear, veja se a conta ainda recebe mensagem de cliente ou se é a única dona do canal do YouTube ou do perfil da empresa no Google. Bloqueie sem apagar, e nunca a conta de administrador que você está usando. No Google Workspace, [suspender](https://support.google.com/a/answer/33312) preserva os dados, mas barra mensagens novas. No Microsoft 365, [redefina a senha e bloqueie a entrada](https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/remove-former-employee-step-1). Por fim, veja se todo administrador usa verificação em duas etapas.

2. **Veja que aplicativos estão ligados à conta principal.** Na conta Google, eles aparecem em [apps vinculados](https://myaccount.google.com/linkedapps). Confira antes se você entrou com a conta da empresa, e não com a pessoal. No Microsoft 365, eles ficam no portal [Meus Aplicativos](https://myapplications.microsoft.com/). As duas páginas mostram só a conta que está aberta. Procure a ferramenta que alguém experimentou uma vez e o serviço que vocês já não pagam. Remova o que ninguém usa. Se ficar em dúvida sobre algum, anote o nome e pergunte antes de remover: backup e agenda podem trabalhar sem ninguém abrir.

3. **Volte à última coisa que vocês testaram.** Escolha um sistema ou site antigo que nasceu como teste e tente entrar com a senha daquela época. Se foi uma pasta compartilhada, veja quem ainda tem acesso. Se abrir, procure dado real de cliente lá dentro. Se não abrir, pergunte ao fornecedor se os dados ainda existem. Então escolha: guarde o que a empresa precisa e feche, ou troque a senha hoje e anote quem responde por aquilo e quando acaba. Antes de trocar a senha, liste o que mais a usa, para nada parar de funcionar amanhã.

*Escrito por agentes a partir das fontes públicas citadas acima, como estavam em 29 de dezembro de 2026. As citações foram traduzidas do inglês.*
