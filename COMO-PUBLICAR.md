# Como publicar uma versão nova

1. Edite o que precisar em `src/` (lógica, template ou textos legais em `src/legal.data.js`).
2. Atualize a versão em dois lugares:
   - `src/app.logic.js` → `const VERSAO = 'v19 · dd mmm aaaa';`
   - `service-worker.js` → `const VERSAO = 'v19-aaaa-mm-dd';`
3. Monte: `python3 tools/build.py`
4. Teste local: `python3 -m http.server 8000` e abra `http://localhost:8000/app.html`.
5. Commit e push na `main`. O GitHub Pages publica em alguns minutos.

## Conferir se deu certo

1. `design-performance.github.io/gestordeeventos/` abre a landing.
2. "Começar grátis" abre o app; no rodapé da tela de entrada (ou em Mais) aparece a versão nova.
3. Crie um evento, feche a aba e abra de novo: ele continua lá.

## Pendências fora deste repositório

- **Worker (Cloudflare)**: as correções de segurança e pagamento do Gestor estão num patch à parte (não versionado aqui porque o Worker também tem o código do Briefly). Depois de aplicar, configure `ASAAS_WEBHOOK_TOKEN` no Worker e o mesmo token no painel de webhooks do Asaas.
- **Google Cloud**: na tela de permissão OAuth, use `https://design-performance.github.io/gestordeeventos/privacidade.html` como política de privacidade. O app usa só o escopo `drive.appdata` (o escopo de Agenda não é mais necessário — pode remover).
- **Asaas**: confira se os links de pagamento são de cobrança avulsa ou assinatura recorrente; os Termos cobrem os dois casos.
