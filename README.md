# Amajaton Jeans

Site institucional de atacado em React e Vite. A Home apresenta a coleção, o catálogo permite filtrar e selecionar modelos e a página Sobre apresenta a fábrica. Contato e seleção abrem o WhatsApp oficial com uma mensagem preenchida para o cliente revisar.

## Rodar localmente

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000 --strictPort
```

Use `npm run build` para gerar `dist/`. Ao hospedar, configure o servidor para entregar `index.html` nas rotas `/catalogo`, `/sobre` e `/contato`. Para gerar uma prévia autocontida após o build, rode `npm run export:html -- /caminho/para/previa.html`. O HTML inclui fontes, fotos e código do site e pode ser aberto localmente. Abrir o WhatsApp requer conexão.

## Validar

```sh
npm test
npm run test:browser
```

Os testes de navegador esperam um servidor na porta 3000, Chromium e Playwright para Python. Use `AMAJATON_URL` para testar outro endereço e `CHROMIUM_PATH` para apontar para outro executável. A variável opcional `AMAJATON_CAPTURES` define a pasta das capturas.

## Atualizar conteúdo

- `src/products.js` contém os nomes editoriais, as lavagens e os estilos das peças fotografadas. Os nomes devem ser conferidos com a marca antes da publicação.
- `src/order.js` contém o número de contato informado pela marca. O site prepara o texto com os modelos. A disponibilidade, os tamanhos e as condições são combinados na conversa.
- As imagens em `src/media` são versões WebP das fotos da coleção. `src/image-widths.json` registra as larguras reais dos arquivos para as imagens responsivas.
- `DESIGN-DNA.md` registra a proposta de identidade para aprovação.
