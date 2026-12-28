# O Ano dos Sonhos — Brilhinho & Ventinho 🌅💛

Um minigame interativo em **pixel art pôr do sol** feito como retrospectiva do nosso ano de 2026, com:
- **Brilhinho** seguida pela sua **Mini Capivara** 🍒
- **Ventinho** seguido pelo seu **Macaquinho** 🐒
- Um mapa 2D explorável dividido em 4 regiões (**Costa Dourada**, **Vila do Outono + Cine Pipoca**, **Bosque das Luzes** e **Mirante de 2026**)
- 12 marcos de memórias (Janeiro a Dezembro) + Carta Final desbloqueável no Mirante
- Trilha sonora 8-bit acolhedora (sem depender de arquivos externos) e suporte completo para celular e computador

---

## Como personalizar suas memórias e fotos

Tudo que você precisa editar está em **um único arquivo**: [`dados.js`](./dados.js)!

1. **Adicionar fotos:**
   - Salve suas imagens dentro da pasta `fotos/` (por exemplo: `fotos/jan.jpg`, `fotos/fev.jpg`, `fotos/jun.jpg`).
   - Abra `dados.js` e preencha o campo `foto` da memória correspondente:
     ```js
     foto: 'fotos/jan.jpg',
     ```
2. **Editar textos, datas e títulos:**
   - Em `dados.js`, altere `data`, `titulo`, `local`, `texto` e `nota` de cada mês em `MEMORIAS`.
3. **Editar a Carta Final:**
   - No topo de `dados.js`, personalize `CONFIG.cartaFinal` (título, parágrafos, foto e assinatura).
4. **Editar as falas dos pets:**
   - Altere `CONFIG.falasPets.capivara` e `CONFIG.falasPets.macaquinho` com piadas internas de vocês!

---

## Como publicar no GitHub Pages (grátis)

1. Suba esta pasta para um repositório no GitHub (por exemplo, `nosso-2026`).
2. No repositório no GitHub, vá em **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
5. Em cerca de 1 minuto o link ficará no ar em `https://SEU-USUARIO.github.io/nosso-2026/`!

---

## Controles
- **Computador:** `WASD` ou Setas para andar · `E` / `Espaço` para abrir memórias · `Tab` para trocar entre Brilhinho e Ventinho · `P` para acariciar os pets · `M` para abrir o Álbum · ou clique diretamente no mapa!
- **Celular:** Toque em qualquer ponto do mapa para andar (ou use o D-pad na tela) e toque nos pets para fazer carinho!
