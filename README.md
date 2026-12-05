# Empreende Brasil

Projeto acadêmico de Empreendedorismo: modelos empresariais, instrumentos contratuais, regimes tributários de 2026 e reforma do consumo em 2027. Estudo de caso: Quiosque da Capinha.

## Rodar localmente

Requisitos: Node.js 22.12+ e npm.

```bash
npm install
npm run dev
```

Acesse http://localhost:5173.

```bash
npm test        # regressão do motor tributário (Node 22 com strip-types)
npm run build   # TypeScript + build de produção (dist)
npm run preview # prévia do build
```

## Publicar na Vercel

Importe o repositório, escolha Framework Preset **Vite**, comando de build `npm run build` e Output Directory `dist`. Não são necessárias variáveis de ambiente.

## Estrutura

- `src/App.tsx`: composição das seções e estado compartilhado.
- `src/components/Layout.tsx` e `Content.tsx`: layout, conteúdo acadêmico e estudo de caso.
- `src/components/Simulators.tsx`: formulários React controlados.
- `src/components/Results.tsx`: tabelas, indicadores e gráficos dos simuladores.
- `src/components/formState.ts`: premissas e conversão das entradas.
- `src/lib/tax.ts`: motor tributário puro, tipado e independente do React.
- `src/styles.css`: identidade visual e responsividade.
- `tests/tax.test.ts`: testes numéricos de regressão.

A migração preserva as fórmulas da versão anterior, incluindo suas hipóteses e limitações. Os resultados agora reagem às mudanças dos campos.

## Escopo

Data-base: 05/12/2026. Simulação educacional para empresa estabelecida, uma atividade, receita até R$ 3,6 milhões e trimestre uniforme. Não substitui apuração oficial.

- 2026: MEI, Simples (Anexos I–V, fator R), Presumido, Real. Tributos locais e encargos líquidos precisam ser informados. Créditos PIS/Cofins são valores inseridos pelo usuário. O modelo não cobre particularidades fiscais ou regimes especiais.
- 2027: MEI com salário mínimo hipotético editável, Simples integral e híbrido com DAS calculado a partir das tabelas 2027–28, Presumido e Real em regime regular com demais tributos informados pelo usuário. CBS hipotética editável, IBS regular de 0,1%, créditos separados, segregação configurável. A hipótese simplificada de split incide sobre parcela do débito líquido, não reproduz a infraestrutura oficial.
- A LC 238/2026 prevê aumento do limite MEI, condicionado à LOA. O cronograma de split é gradual. As alíquotas de referência devem ser revistas antes de uso fora da demonstração acadêmica.

## Fontes

Referências oficiais e materiais de aula identificados na própria página. Não foram publicados os PDFs originais nem dados de identificação do aluno.

## Privacidade

Cálculos no navegador. Sem cadastro, armazenamento remoto ou coleta de informações.

## Próximas evoluções

Apuração trimestral variável, receitas por atividade, validação CNAE, regimes setoriais, cálculo detalhado de ICMS/ISS e IPI, exportação de relatório e atualização de normas.
