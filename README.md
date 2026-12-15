<div align="center">

<img src="docs/banner.jpg" alt="Ghostprint: você não é anônimo" width="100%" />

<br />

[![Demo ao vivo](https://img.shields.io/badge/demo-ao_vivo-c8ff2e?style=for-the-badge&labelColor=050607)](https://zatabits.com.br/ghostprint/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-c8ff2e?style=for-the-badge&logo=javascript&logoColor=c8ff2e&labelColor=050607)](#-stack)
[![PHP](https://img.shields.io/badge/PHP-8.1+-c8ff2e?style=for-the-badge&logo=php&logoColor=c8ff2e&labelColor=050607)](#-stack)
[![MySQL](https://img.shields.io/badge/MySQL-PDO-c8ff2e?style=for-the-badge&logo=mysql&logoColor=c8ff2e&labelColor=050607)](#-stack)
[![Zero dependências](https://img.shields.io/badge/depend%C3%AAncias-0-c8ff2e?style=for-the-badge&labelColor=050607)](#-stack)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-c8ff2e?style=for-the-badge&labelColor=050607)](LICENSE)

**Seu navegador tem uma digital. Descubra a sua em 4 segundos.**

[Testar agora](https://zatabits.com.br/ghostprint/) · [Como funciona](#-como-funciona) · [Segurança](#-segurança-e-privacidade) · [Rodar local](#-rodar-localmente)

</div>

---

## 👻 O que é

O **Ghostprint** é um laboratório interativo de **browser fingerprinting**. Sem cookies, sem login e sem pedir nenhuma permissão, a página coleta **24 sinais passivos** do navegador (GPU via WebGL, canvas, áudio, fontes instaladas, Client Hints, layout do teclado, vozes, WebRTC…), calcula uma identidade SHA-256 estável e mostra pra pessoa tudo o que um rastreador consegue saber sobre ela.

A parte que mais assusta: **abra o site numa aba anônima ou apague todos os cookies e escaneie de novo.** Ele continua sabendo que é você.

<div align="center">
  <img src="docs/demo.gif" alt="Varredura do Ghostprint em ação" width="88%" />
</div>

## ✨ O que ele faz

| | |
|---|---|
| 🧬 **Ghost ID + digital procedural** | Um padrão de cristas único, desenhado a partir do hash do visitante. |
| 📊 **Entropia e unicidade** | Bits de informação e "identificável entre 1 em N navegadores". |
| 🕵️ **Motor de inferência** | O dossiê que um rastreador montaria: SO real, perfil da máquina, dev ou designer, teclado ABNT2, fuso, bateria, hábitos. |
| 🥷 **Teste da aba anônima** | Com o servidor ativo, o visitante é reconhecido mesmo depois de limpar cookies ou abrir uma janela anônima. |
| 🛡️ **Auditoria de blindagem** | Nota de 0 a 100 com recomendações personalizadas pro navegador de quem testou. |
| 🌎 **Acessível e bilíngue** | PT-BR / EN, ícones só em SVG, `prefers-reduced-motion` respeitado, 100% responsivo. |

## 📸 Telas

<table>
  <tr>
    <td width="68%"><img src="docs/hero.jpg" alt="Tela inicial do Ghostprint" /></td>
    <td width="32%" rowspan="2"><img src="docs/mobile.jpg" alt="Resultado no celular" /></td>
  </tr>
  <tr>
    <td><img src="docs/resultado.jpg" alt="Resultado: seu navegador é único" /></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/aba-anonima.jpg" alt="Você limpou tudo. Não adiantou." /></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/blindagem.jpg" alt="Índice de blindagem de 0 a 100" /></td>
  </tr>
</table>

## ⚙️ Como funciona

```mermaid
flowchart LR
    A[24 sondas no navegador] --> B[Hash SHA-256 de cada sinal]
    B --> C[Ghost ID + entropia + inferências]
    C -->|POST só com hashes| D[API PHP]
    D -->|HMAC-SHA256 + pepper| E[(MySQL)]
    E -->|visitas e agregados| C
    C -.->|sem servidor| F[localStorage]
```

1. **Coleta silenciosa:** APIs comuns do navegador revelam GPU, fontes instaladas, fuso, idiomas, teclado e como o hardware desenha pixels e processa áudio.
2. **Entropia somada:** cada sinal sozinho é comum. Juntos, os bits se somam, e 33 bits já bastam pra distinguir cada pessoa do planeta.
3. **Identidade persistente:** o hash resultante sobrevive a limpeza de cookies e a janelas anônimas. Nada fica salvo no navegador pra você apagar.

<details>
<summary><b>Os 24 sinais coletados</b></summary>

| Categoria | Sinais |
|---|---|
| **Hardware** | GPU · Processador e memória · Tela · Capacidades de cor · Entrada (toque/ponteiro) · Bateria |
| **Software** | Navegador · Sistema (Client Hints) · Parâmetros WebGL · Canvas · Fontes instaladas · Motor matemático · Codecs de mídia · Preferências visuais · Áudio · Vozes de síntese · Cota de armazenamento |
| **Local** | Fuso horário · Idiomas · Formatos regionais · Layout do teclado |
| **Privacidade** | Sinais de privacidade (DNT/GPC) · WebRTC · Bloqueador de anúncios |

</details>

## 🔐 Segurança e privacidade

Um site que mostra como você é rastreado não pode, ele mesmo, virar um rastreador. Então:

- **Zero dados brutos no servidor:** o cliente envia só hashes SHA-256, que o servidor ainda re-chaveia com HMAC-SHA256 e um pepper secreto. Um vazamento do banco não revela nada sem o segredo.
- **Sem IP armazenado:** o rate limit (20 req/min) usa um HMAC truncado do IP, e janelas antigas são limpas automaticamente.
- **Validação estrita:** whitelist de ações e de IDs de sinais, regex `^[a-f0-9]{64}$`, corpo limitado a 8 KB, `Content-Type` obrigatório e profundidade de JSON limitada.
- **Anti-CSRF:** requisições com `Origin` de outro host são recusadas.
- **SQL injection:** PDO com prepared statements reais (`EMULATE_PREPARES=false`).
- **Erros opacos:** o cliente recebe só códigos genéricos; os detalhes vão para o `error_log`.
- **Headers:** CSP sem `unsafe-inline`, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy` e COOP.
- **LGPD, art. 18:** o botão "Esquecer-me" apaga o registro e decrementa os agregados na hora.
- **Agregados anônimos:** `gp_signals` conta quantas digitais distintas compartilham cada valor, o que alimenta o "X% dos visitantes compartilham" a partir de 20 registros.

## 🧰 Stack

- **Front-end:** HTML + CSS + JavaScript ES Modules puros. Sem framework, sem build, sem nenhuma dependência.
- **Back-end:** PHP 8.1+ com PDO.
- **Banco:** MySQL.
- **Hospedagem:** Hostinger, com HTTPS obrigatório (`crypto.subtle` e a Keyboard API só rodam em contexto seguro).

## 📁 Estrutura

```
ghostprint/                ← pasta que vai para o servidor
├── index.html
├── .htaccess              ← CSP estrita, HSTS, HTTPS forçado, headers de segurança
├── assets/
│   ├── css/app.css
│   ├── img/
│   └── js/
│       ├── app.js         ← interface e fluxo da varredura
│       ├── probes.js      ← as 24 sondas
│       ├── engine.js      ← hash, entropia, inferências e auditoria
│       └── i18n.js        ← textos PT-BR / EN
└── api/
    ├── index.php          ← POST ?action=visit | forget
    ├── config.sample.php  ← copie para config.php (fora do Git)
    ├── schema.sql
    └── .htaccess          ← bloqueia config.php e schema.sql
docs/                      ← imagens deste README
```

## 💻 Rodar localmente

```bash
git clone https://github.com/BrunoZanquetta/ghostprint.git
cd ghostprint
python -m http.server 5178 --directory ghostprint
```

Abra `http://localhost:5178`. Sem PHP local, o app cai automaticamente no **modo local** (o reconhecimento usa `localStorage`), e o erro 501 no console é esperado.

<details>
<summary><b>Deploy com banco de dados (Hostinger)</b></summary>

O site funciona sem banco, mas o efeito principal, **reconhecer o visitante na aba anônima**, precisa do MySQL.

**Banco**

1. hPanel → **Bancos de dados → MySQL** → crie um banco (ex.: `ghostprint`) e um usuário com senha forte.
2. hPanel → **phpMyAdmin** → selecione o banco → **Importar** → `api/schema.sql`.
3. Gere o segredo do servidor (pepper):
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Copie `api/config.sample.php` para `api/config.php` e preencha `db_name`, `db_user`, `db_pass` e `pepper`. O `config.php` **nunca** vai para o Git.

**Upload**

1. Gerenciador de Arquivos → `public_html/` → crie a pasta `ghostprint` (ou aponte um subdomínio para ela).
2. Envie todo o conteúdo de `ghostprint/`, **incluindo os `.htaccess`** (arquivos ocultos).
3. Em **Avançado → Configuração PHP**, confirme PHP **8.1 ou superior**.
4. Garanta o SSL ativo.
5. Acesse o site, rode a varredura e depois abra a mesma URL numa janela anônima. A segunda varredura deve dizer *"Você limpou tudo. Não adiantou."*

Para checar a API isoladamente: um `GET` em `/ghostprint/api/` deve responder `405 method_not_allowed`. Se aparecer `not_configured`, revise o `config.php`.

</details>

## ⚠️ Aviso

Projeto **educacional**, feito pra mostrar na prática como o fingerprinting funciona e como se defender dele. Nenhum dado bruto sai do navegador de quem testa.

<details>
<summary>🇺🇸 <b>English summary</b></summary>

Ghostprint is an interactive browser fingerprinting lab. With no cookies, no login and no permission prompts, it reads 24 passive browser signals, builds a stable SHA-256 identity and shows what a tracker can infer about you, including recognizing you again in a private window. The server only ever receives SHA-256 hashes, re-keyed with HMAC and a secret pepper; no IPs are stored and a "Forget me" button deletes your record instantly. Vanilla JS (zero dependencies), PHP 8.1+ and MySQL. Live demo: https://zatabits.com.br/ghostprint/

</details>

---

<div align="center">

Projetado e construído por **Bruno Zanquetta** · Full-Stack & Cybersecurity

[![Portfólio](https://img.shields.io/badge/Portf%C3%B3lio-050607?style=for-the-badge&logo=googlechrome&logoColor=c8ff2e)](https://brunozanquetta.zatabits.com.br)
[![Instagram](https://img.shields.io/badge/Instagram-050607?style=for-the-badge&logo=instagram&logoColor=c8ff2e)](https://www.instagram.com/dev_brunozanquetta/)
[![GitHub](https://img.shields.io/badge/GitHub-050607?style=for-the-badge&logo=github&logoColor=c8ff2e)](https://github.com/BrunoZanquetta)

<sub>Se o Ghostprint te pegou, deixa uma ⭐ no repositório.</sub>

</div>
