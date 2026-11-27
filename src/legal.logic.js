/*@@LEGAL@@*/

class Component extends DCLogic {
  state = { doc: null };

  componentDidMount() {
    try { document.documentElement.lang = 'pt-BR'; } catch (e) {}
    try {
      const p = (location.pathname + location.hash).toLowerCase();
      if (p.indexOf('privacidade') >= 0) this.setState({ doc: 'privacidade' });
    } catch (e) {}
  }

  renderVals() {
    const inicial = this.props.documento === 'Privacidade' ? 'privacidade' : 'termos';
    const atual = this.state.doc || inicial;
    const d = atual === 'privacidade' ? PRIVACIDADE : TERMOS;
    try { document.title = d.titulo + ' — Gestor de Eventos'; } catch (e) {}
    return {
      titulo: d.titulo,
      resumo: d.resumo,
      atualizado: 'Última atualização: ' + LEGAL_ATUALIZADO,
      secoes: d.secoes.map(s => ({ t: s.t, ps: s.ps.map(t => ({ t })) })),
      abas: [['termos', 'Termos de uso'], ['privacidade', 'Privacidade']].map(([k, label]) => ({
        label,
        atual: atual === k ? 'page' : 'false',
        onPick: () => {
          this.setState({ doc: k });
          try { history.replaceState(null, '', k === 'privacidade' ? 'privacidade.html' : 'termos.html'); } catch (e) {}
        },
        bg: atual === k ? 'var(--gray-900)' : 'var(--gray-0)',
        fg: atual === k ? 'var(--gray-25)' : 'var(--gray-600)',
        bd: atual === k ? 'var(--gray-900)' : 'var(--border-default)'
      }))
    };
  }
}
