# Empreende Brasil

Projeto acadêmico de Empreendedorismo: modelos empresariais, instrumentos contratuais, regimes tributários de 2026 e reforma do consumo em 2027. Estudo de caso: Quiosque da Capinha.

## Rodar

Site estático, sem dependências, banco de dados, API ou build. Abra index.html no navegador ou execute:

```bash
python -m http.server 8000
```

Acesse http://localhost:8000.

Para publicar na Vercel, importe este repositório, selecione Framework Preset **Other**, raiz do projeto e nenhum comando de build; mantenha a saída na raiz (.) se solicitado. Alternativamente, use GitHub Pages: Settings > Pages > Deploy from a branch > main / (root).

## Estrutura

- index.html: conteúdo acadêmico, estilos, formulários, referências.
- tax.js: motor de cálculo e integração com a interface.
- tax.test.js: testes numéricos, executáveis com `node tax.test.js`.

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
