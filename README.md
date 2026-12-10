# Gestor de Eventos

App (PWA) para quem produz eventos: agenda, valor fechado e gastos por evento, checklist, Modo Dia D para o dia do evento e painel financeiro comparando períodos.

![Gestor de Eventos](og-gestor.png)

> **Fase aberta e gratuita (desde a v19, dez/2026):** todos os recursos liberados, sem cartão e sem prazo. Em troca, o app conta usos de forma anônima para entendermos o que as pessoas realmente usam.

**No ar:** <https://design-performance.github.io/gestordeeventos/> (landing) · [`/app.html`](https://design-performance.github.io/gestordeeventos/app.html) (app)

## Como funciona

- **Dados do usuário ficam no aparelho** (localStorage), salvos automaticamente a cada alteração. Backup em arquivo: "Guardar cópia da agenda" gera um `.json`; no celular abre o menu de compartilhar (salvar em Arquivos, Drive, WhatsApp ou e-mail) e no computador baixa o arquivo. "Restaurar uma cópia" lê esse arquivo. Não há mais conexão com o Google (saiu na v21).
- **Conta e acesso** passam pelo Worker na Cloudflare (`ge-entrar`, `ge-login-pin`, `ge-login-token`, `ge-validate`): o e-mail de acesso traz um **código de 6 números** (vale 30 min, uma vez; serve para entrar no computador com o e-mail aberto no celular) e um link (vale 7 dias). Limite de 5 tentativas de código a cada 15 min por e-mail. Também dá para entrar com o código pessoal `GE-XXXXXX`. Limite de 3 aparelhos. Com `GE_GRATIS = true` no Worker, toda conta nova entra no plano `livre` (sem prazo) e contas antigas em `teste` são convertidas. O app só confia no que o servidor diz: não existe licença gerada no aparelho.
- **Uso anônimo** (`ge-uso`): o app manda só o tipo de ação, sem e-mail nem dados de evento, e o Worker soma por dia na tabela `ge_uso` do D1. Tipos: `app_aberto` (1× por dia por aparelho), `evento_criado`, `painel_aberto`, `diad_aberto`, `relatorio`, `importou_agenda` (`backup_drive` ficou sem uso na v21). Limite de 120 chamadas por IP por hora.
- **Lembrete de backup:** com 3 eventos ou mais, se nunca guardou cópia ou a última tem mais de 14 dias e algo mudou desde então, a agenda mostra uma faixa verde-clara com "Guardar" (pode fechar). Em Mais aparece "Último backup: hoje / há N dias".
- **Pagamento** (desligado na fase gratuita): links do Asaas (anual e mensal) e webhook do Worker que libera o plano pelo e-mail do pagador. O código continua no app para quando houver planos pagos.
- **Sem IA.** O Worker é compartilhado com o Briefly (que usa Gemini), mas nenhuma rota do Gestor chama IA.
- **Instalável e offline:** `manifest.webmanifest` + `service-worker.js` (páginas: rede primeiro; resto: cache).
- **Compartilhamento e aba:** cada página publicada tem no `<head>` estático título, descrição, ícone da aba e o cartão de compartilhamento (Open Graph/Twitter) com `og-gestor.png`. Esse bloco fica entre `<!--seo-->` e `<!--/seo-->` e é gerado pelo `tools/build.py` (textos no dicionário `SEO`). Precisa estar no HTML estático porque WhatsApp, Instagram e Google não rodam JavaScript.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `index.html`, `app.html`, `termos.html`, `privacidade.html` | Páginas publicadas (pacotes exportados do Claude Design — **não edite à mão**) |
| `src/app.logic.js` | Lógica do app (classe `Component`) |
| `src/app.template.html` | Template HTML do app (com o marcador `/*@@LOGIC@@*/`) |
| `src/landing.*`, `src/legal.logic.js`, `src/termos.template.html`, `src/privacidade.template.html` | Landing e páginas legais |
| `src/legal.data.js` | Textos de Termos e Privacidade — fonte única, usada pelo app e pelas páginas |
| `tools/build.py` | Injeta `src/` nos pacotes publicados |
| `manifest.webmanifest`, `service-worker.js`, `icone-*.png` | PWA |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Ícone da aba e da tela inicial do iPhone |
| `og-gestor.png` | Cartão de compartilhamento (1200×630) |
| `tools/og/` | Fontes do cartão e do ícone (`og.html` usa Space Grotesk, Newsreader e IBM Plex Mono do `@fontsource`; renderize com Playwright em 1200×630) |

## Editar e publicar

```bash
# 1. edite os arquivos em src/
# 2. monte as páginas
python3 tools/build.py
# 3. teste local (o service worker exige localhost)
python3 -m http.server 8000      # abra http://localhost:8000/app.html
# 4. troque VERSAO em service-worker.js e VERSAO em src/app.logic.js, monte de novo, faça commit e push na main
```

O GitHub Pages publica a `main` (raiz) em alguns minutos. Quem já tem o app aberto pega a versão nova na próxima vez que abrir.

## Histórico

- **v23 (10/12/2026)** — "Já tenho um código" aceita o código de 6 números do e-mail (com o e-mail junto) e o código pessoal GE-XXXXXX no mesmo campo; antes o código do e-mail digitado ali dava "Código não encontrado".

- **v22 (10/12/2026)** — entrada com código de 6 números enviado por e-mail (funciona no celular e no computador), tela de entrada em duas etapas (e-mail → código, com envio automático ao completar os 6 números).

- **v21 (10/12/2026)** — sai o backup no Google Drive (no celular o navegador bloqueava a renovação e o app pedia login do Google a cada abertura); entra "Guardar cópia da agenda" com menu de compartilhar no celular, lembrete discreto e "Último backup" em Mais. Seletores Mês/Semana/Ano/Lista e Mês/Ano em trilho segmentado; no desktop, Semana, Ano e Lista usam a largura toda. Landing, Termos e Privacidade sem menção ao Drive.

- **v20 (10/12/2026)** — backup do Drive sem alarme falso (faixa neutra só com alteração pendente, aviso de permissão não marcada, 403 deixa de contar como acesso expirado); ícone da aba, cartão de compartilhamento e `<head>` com descrição em todas as páginas; CPF removido dos textos legais.
- **v19 (09/12/2026)** — Gestor gratuito (fase aberta): plano `livre`, landing "De graça. De verdade.", FAQ "É grátis mesmo?", Termos com seção "Fase gratuita, planos e pagamento", contagem anônima de uso.

- **v18 (27/11/2026)** — revisão completa após teste com 6 perfis de usuário: salvamento automático (antes não salvava), instalação/offline, valores no formato brasileiro, proteção contra dados malformados, fuso horário local, Dia D que nunca trava, acesso decidido só pelo servidor, liberação automática após pagamento, painel com período atual e contas corrigidas, importação .ics com recorrência e eventos de vários dias, desfazer importação/exclusão, confirmação de exclusão, acessibilidade (teclado, leitor de tela, contraste, foco, Esc), tela "Mais" com conta, backup e suporte, textos legais atualizados.
- v17 (24/10/2026) — versão anterior.
