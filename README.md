# Gestor de Eventos

App (PWA) para quem produz eventos: agenda, valor fechado e gastos por evento, checklist, Modo Dia D para o dia do evento e painel financeiro comparando períodos.

**No ar:** <https://design-performance.github.io/gestordeeventos/> (landing) · [`/app.html`](https://design-performance.github.io/gestordeeventos/app.html) (app)

## Como funciona

- **Dados do usuário ficam no aparelho** (localStorage), salvos automaticamente a cada alteração. Backup opcional no Google Drive do próprio usuário (pasta reservada do app, escopo `drive.appdata`), com junção automática entre aparelhos: por evento vale a versão mais recente e as exclusões viajam junto.
- **Conta e acesso** passam pelo Worker na Cloudflare (`ge-entrar`, `ge-login-token`, `ge-validate`): link mágico por e-mail, código pessoal `GE-XXXXXX`, teste de 7 dias, limite de 3 aparelhos. O app só confia no que o servidor diz: não existe licença gerada no aparelho.
- **Pagamento** pelos links do Asaas (anual e mensal). O webhook do Worker libera o plano pelo e-mail do pagador; o app confere sozinho enquanto a tela de planos está aberta.
- **Sem IA.** O Worker é compartilhado com o Briefly (que usa Gemini), mas nenhuma rota do Gestor chama IA.
- **Instalável e offline:** `manifest.webmanifest` + `service-worker.js` (páginas: rede primeiro; resto: cache).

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

- **v18 (27/11/2026)** — revisão completa após teste com 6 perfis de usuário: salvamento automático (antes não salvava), instalação/offline, valores no formato brasileiro, proteção contra dados malformados, fuso horário local, Dia D que nunca trava, acesso decidido só pelo servidor, liberação automática após pagamento, painel com período atual e contas corrigidas, importação .ics com recorrência e eventos de vários dias, desfazer importação/exclusão, confirmação de exclusão, acessibilidade (teclado, leitor de tela, contraste, foco, Esc), tela "Mais" com conta, backup e suporte, textos legais atualizados.
- v17 (24/10/2026) — versão anterior.
