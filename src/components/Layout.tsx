export function Header() {
  return (
    <header><nav aria-label="Navegação principal"><a className="brand" href="#inicio">◈ Empreende Brasil</a><div className="navlinks"><a href="#modelos">Modelos</a><a href="#contratos">Contratos</a><a href="#atual">Simulador 2026</a><a href="#reforma">Reforma</a><a href="#futuro">Simulador 2027</a><a href="#caso">Estudo de caso</a><a href="#fontes">Fontes</a></div></nav></header>
  );
}

export function Hero() {
  return (
    <div className="hero" id="inicio"><div className="wrap"><div><span className="eyebrow">Projeto acadêmico · Empreendedorismo</span><h1>Entenda os impostos.<br />Planeje seu negócio.</h1><p>Um laboratório de decisões empresariais para compreender a tributação brasileira, comparar regimes e visualizar como a reforma do consumo pode transformar o fluxo de caixa.</p><div className="actions"><a className="btn" href="#atual">Começar simulação →</a><a className="btn secondary" href="#caso">Explorar o estudo de caso</a></div></div><aside className="hero-card"><span className="eyebrow">Da teoria à prática</span><strong>2026 → 2027</strong><p>Uma mudança no modo de tributar e recolher.</p><hr /><strong>4 regimes</strong><p>MEI, Simples Nacional, Lucro Presumido e Lucro Real.</p><hr /><small style={{"color":"#c4d4e0"}}>Base normativa consultada em 05/12/2026. Simulações didáticas, não apuração fiscal oficial.</small></aside></div></div>

  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div style={{display:"flex",flexWrap:"wrap",justifyContent:"space-between",gap:"24px",alignItems:"flex-start"}}>
          <div>
            <strong style={{color:"#fff"}}>◈ Empreende Brasil</strong><br />
            <small style={{color:"inherit"}}>Trabalho acadêmico de Empreendedorismo</small>
          </div>
          <div style={{overflowWrap:"anywhere"}}>
            <small style={{color:"inherit"}}>Universidade Tecnológica Federal do Paraná · UTFPR</small><br />
            <strong style={{color:"#fff"}}>Paulo Tarfesson Cunha Fontele</strong><br />
            <a href="mailto:paulotarfesson@alunos.utfpr.edu.br">paulotarfesson@alunos.utfpr.edu.br</a><br />
            <small style={{color:"inherit"}}>ELH05 - S11 - Noções jurídicas para empreendedores</small>
          </div>
        </div>
        <div style={{borderTop:"1px solid #48657a",marginTop:"20px",paddingTop:"14px"}}>
          <small style={{color:"inherit"}}>Simulação educacional independente · Sem vínculo institucional oficial.</small>
        </div>
      </div>
    </footer>
  );
}
