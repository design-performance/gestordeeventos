
class Component extends DCLogic {
  componentDidMount() {
    try { document.documentElement.lang = 'pt-BR'; } catch (e) {}
    try {
      if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('service-worker.js').catch(() => {});
    } catch (e) {}
  }
  renderVals() {
    const dias = [];
    const marcados = { 3: '#5b6f8c', 8: 'var(--accent-500)', 14: '#7d8a5b', 18: '#a9788c', 19: '#a9788c', 25: '#b8380c' };
    for (let i = 0; i < 35; i++) {
      const n = i - 3;
      const fora = n < 1 || n > 31;
      dias.push({
        n: fora ? '' : n,
        tem: !!marcados[n],
        cor: marcados[n] || 'transparent',
        bg: n === 18 ? 'var(--gray-900)' : 'var(--gray-0)',
        bd: n === 18 ? 'var(--gray-900)' : 'var(--border-default)',
        fg: n === 18 ? 'var(--gray-25)' : (fora ? 'transparent' : 'var(--gray-600)')
      });
    }

    const itens = [
      'Eventos ilimitados',
      'Agenda mês, semana, ano e lista',
      'Gastos por categoria e orçamento',
      'Painel financeiro e comparações',
      'Relatório em PDF com sua marca',
      'Suporte por e-mail com quem criou o app'
    ].map(t => ({ t }));

    return {
      linkApp: this.props.linkApp ?? 'app.html',
      demoDias: dias,
      demoNumeros: [
        { label: 'Orçamento', valor: 'R$ 42k', sub: 'fechado com o cliente', bg: 'var(--gray-25)', bd: 'var(--border-default)', fg: 'var(--text-primary)', rot: 'var(--gray-400)', subFg: 'var(--gray-500)' },
        { label: 'Gasto até agora', valor: 'R$ 24k', sub: '58% do previsto', bg: 'var(--gray-25)', bd: 'var(--border-default)', fg: 'var(--success-500)', rot: 'var(--gray-400)', subFg: 'var(--gray-500)' },
        { label: 'Disponível', valor: 'R$ 18k', sub: 'ainda no orçamento', bg: 'var(--gray-900)', bd: 'var(--gray-900)', fg: 'var(--gray-25)', rot: 'var(--accent-300)', subFg: 'var(--text-inverse-secondary)' },
        { label: 'Por convidado', valor: 'R$ 133', sub: '180 convidados', bg: 'var(--gray-25)', bd: 'var(--border-default)', fg: 'var(--text-primary)', rot: 'var(--gray-400)', subFg: 'var(--gray-500)' }
      ],
      demoGastos: [
        { k: 'Buffet', v: 'R$ 14,2k', p: '59%', w: '100%', c: 'var(--accent-500)' },
        { k: 'Som & Luz', v: 'R$ 5,1k', p: '21%', w: '36%', c: '#7d8a5b' },
        { k: 'Estrutura', v: 'R$ 3,4k', p: '14%', w: '24%', c: '#5b6f8c' },
        { k: 'Equipe', v: 'R$ 1,3k', p: '6%', w: '9%', c: '#a9788c' }
      ],
      demoTarefas: [
        { t: 'Fechar contrato', done: true },
        { t: 'Reservar o espaço', done: true },
        { t: 'Contratar buffet', done: true },
        { t: 'Aprovar layout do salão', done: false },
        { t: 'Enviar convites', done: false }
      ].map(t => ({
        t: t.t,
        bd: t.done ? '#a9788c' : 'var(--gray-300)',
        bg: t.done ? '#a9788c' : 'transparent',
        op: t.done ? 1 : 0,
        fg: t.done ? 'var(--gray-400)' : 'var(--text-primary)',
        deco: t.done ? 'line-through' : 'none'
      })),
      antes: [
        { t: 'Planilha', d: 'não abre na correria' },
        { t: 'WhatsApp', d: 'o combinado se perde na conversa' },
        { t: 'Bloco de notas', d: 'a tarefa fica num lugar só seu' },
        { t: 'PDFs soltos', d: 'contrato num e-mail antigo' },
        { t: 'Memória', d: 'quanto já saiu desse evento?' },
        { t: 'Extrato do banco', d: 'misturado com gasto pessoal' }
      ],
      depois: [
        { t: 'Agenda', d: 'mês, semana, ano e lista' },
        { t: 'Orçamento', d: 'previsto contra realizado' },
        { t: 'Gastos', d: 'por categoria, somando sozinho' },
        { t: 'Checklist', d: 'com aviso quando atrasa' },
        { t: 'Painel', d: 'margem do mês e do ano' },
        { t: 'Relatório', d: 'PDF pronto pro cliente' }
      ],
      dores: [
        { n: '01', t: 'O orçamento fica na cabeça', d: 'Você lembra do valor fechado, mas não de quanto já saiu.' },
        { n: '02', t: 'A planilha quebra na correria', d: 'No meio do evento ninguém abre planilha no celular.' },
        { n: '03', t: 'Não dá para comparar', d: 'Este agosto foi melhor que o passado? Ninguém sabe dizer.' },
        { n: '04', t: 'A tarefa esquecida aparece tarde', d: 'Quando lembra do convite, já é véspera.' }
      ],
      recursos: [
        { n: '1', t: 'Agenda que você entende de relance', d: 'Mês, semana, ano e lista. Cores por tipo de evento, arrastar para mudar a data, e toque num dia vazio para criar.' },
        { n: '2', t: 'Edição direta no card', d: 'Sem abrir tela nova: toca no evento e já digita local, cliente, convidados, equipe e fornecedores.' },
        { n: '3', t: 'Gastos por categoria', d: 'Buffet, estrutura, som, equipe. O total soma sozinho e avisa quando passa do orçamento.' },
        { n: '4', t: 'Painel que responde a pergunta certa', d: 'Receita, custo e margem do mês. Mais custo médio por evento e por convidado.' },
        { n: '5', t: 'Comparar qualquer período', d: 'Este mês contra o passado, este ano contra o anterior, ou dois meses que você escolher.' },
        { n: '6', t: 'Relatório em PDF', d: 'Do evento ou do período, com o nome da sua produtora no cabeçalho, pronto para mandar ao cliente.' }
      ],
      seguranca: [
        { t: 'Sem acesso ao seu Google, e-mail ou contatos: o app só pede o seu e-mail para entrar' },
        { t: 'Funciona sem internet: no meio do evento, sem sinal, continua tudo' },
        { t: 'Você baixa um backup em arquivo quando quiser' },
        { t: 'Parou de usar? Seus dados continuam com você: o backup segue disponível' }
      ],
      planos: [
        {
          nome: 'Gratuito', preco: 'R$ 0', nota: 'sem cartão · sem prazo',
          badge: 'Fase aberta',
          bg: 'var(--gray-900)', bd: 'var(--gray-900)', fg: 'var(--gray-25)', sub: 'var(--text-inverse-secondary)',
          check: 'var(--accent-300)', btnBg: 'var(--accent-500)', btnFg: 'var(--gray-950)', btnBd: 'var(--accent-500)',
          itens
        }
      ],
      planosPagos: [
        {
          nome: 'Anual', preco: this.props.precoAnual ?? 'R$ 29', nota: 'R$ 348 cobrados uma vez por ano',
          badge: 'Economize R$ 131,88',
          bg: 'var(--gray-900)', bd: 'var(--gray-900)', fg: 'var(--gray-25)', sub: 'var(--text-inverse-secondary)',
          check: 'var(--accent-300)', btnBg: 'var(--accent-500)', btnFg: 'var(--gray-950)', btnBd: 'var(--accent-500)',
          itens
        },
        {
          nome: 'Mensal', preco: this.props.precoMensal ?? 'R$ 39,99', nota: 'cancele quando quiser',
          badge: '',
          bg: 'var(--gray-0)', bd: 'var(--border-default)', fg: 'var(--text-primary)', sub: 'var(--gray-500)',
          check: 'var(--success-500)', btnBg: 'var(--gray-0)', btnFg: 'var(--gray-900)', btnBd: 'var(--gray-900)',
          itens
        }
      ],
      faq: [
        { p: 'Preciso instalar algo da loja de aplicativos?', r: 'Não. Abre no navegador do celular e, se você quiser, instala na tela de início com um toque — daí funciona como qualquer aplicativo, inclusive sem internet.' },
        { p: 'Onde ficam os dados dos meus clientes e convidados?', r: 'No seu aparelho. Não mantemos servidor com essas informações, e a cópia de segurança é um arquivo que fica com você.' },
        { p: 'E se eu trocar de celular?', r: 'Em Mais, toque em Guardar cópia da agenda e salve o arquivo onde preferir (Arquivos, Drive, WhatsApp ou e-mail). No aparelho novo, entre com o mesmo e-mail e toque em Restaurar uma cópia: a agenda volta inteira.' },
        { p: 'É grátis mesmo?', r: 'É. O Gestor está em fase aberta: tudo liberado, sem cartão e sem prazo para acabar. Você só entra com o e-mail.' },
        { p: 'E se um dia virar pago?', r: 'Você será avisado com antecedência. A agenda que você já cadastrou continua sua, no aparelho, e o backup segue funcionando.' },
        { p: 'Serve para qualquer tipo de evento?', r: 'Sim. Já vem com casamento, corporativo, show, feira, evento interno, workshop e outros — e o tipo é só uma cor e um rótulo, então você usa como quiser.' },
        { p: 'Funciona sem internet?', r: 'Funciona. No meio do evento, sem sinal, você cadastra, edita e lança gastos normalmente. Quando a conexão volta, o backup sobe sozinho.' },
        { p: 'Consigo importar minha planilha atual?', r: 'Planilha ainda não — mas a sua agenda sim. Exporte do Google Agenda, Outlook ou iPhone e importe o arquivo: os compromissos viram eventos, e você completa orçamento e gastos depois.' },
        { p: 'Se eu parar de usar, perco meus dados?', r: 'Não. A agenda fica no seu aparelho, o botão de backup continua funcionando e a cópia que você guardou é sua.' }
      ]
    };
  }
}

