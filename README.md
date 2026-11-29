# Templo Romano de Évora — Realidade Aumentada na web

Aplicação web (sem instalação) que coloca o Templo Romano de Évora em realidade aumentada.
Ao abrir o link, o utilizador é convidado a encontrar uma superfície plana (chão ou mesa),
coloca o templo com um toque e pode **rodá-lo** e **aumentar/diminuir a escala**.

**Ver online:** https://evorawebxr.github.io/EvoraWebXR/

| Dispositivo | Como funciona |
|---|---|
| Android (Chrome) | WebXR: mensagem "Encontre uma superfície plana", toque para colocar, dois dedos a torcer = rodar, pinça = escala, um dedo = mover. |
| iPhone / iPad (Safari) | AR Quick Look (ficheiro `.usdz`). A Apple mostra a sua própria mensagem para procurar superfície; rodar/escalar com gestos. |
| PC | Visualizador 3D (rato para orbitar/zoom) com botões **Rodar** e **Escala** (atalhos ← → + −) e QR code para abrir no telemóvel. |

Tecnologia: [`<model-viewer>`](https://modelviewer.dev) 4.1.0 (Google, gratuito, carregado por CDN) e
[`qrcode-generator`](https://github.com/kazuhikoarase/qrcode-generator). Não precisa de Node nem de build.

## Estrutura

```
index.html                 página única
css/style.css              estilos
js/app.js                  lógica (deteção de AR, mensagens, controlos 3D, QR)
models/roman-temple.glb    modelo para web/Android (Draco + texturas WebP 2048 px, 1,6 MB)
models/roman-temple.usdz   modelo para iPhone (texturas 2048 px, 11,6 MB)
images/poster.webp         imagem mostrada enquanto o modelo carrega
```

O modelo foi exportado do `RomanTemple.blend` (objeto `RomanTemple_LOD0`, 107 k triângulos)
à escala **1:50** — cerca de 52 cm de comprimento quando colocado, para caber numa mesa.

> Nota: está fixada a versão 4.1.0 do model-viewer. A 4.2.x tem um bug em que mudar
> `orientation`/`scale` fora da AR lança um erro e não volta a desenhar o modelo.

## Testar localmente (PC)

```powershell
python -m http.server 8080
```

Abrir <http://localhost:8080>. No PC só existe o modo 3D.

Para testar a AR no telemóvel é preciso **HTTPS** (a câmara só funciona em sites seguros).
O mais simples é publicar (ver abaixo) e abrir o link no telemóvel. Em Android também é possível
ligar o telemóvel por USB e usar `chrome://inspect` → *Port forwarding* `8080 → localhost:8080`.

## Publicar gratuitamente

### Recomendado: GitHub Pages

1. Fazer commit e push deste repositório para `github.com/evorawebxr/EvoraWebXR`.
2. O repositório tem de ser **público** (no plano gratuito).
3. No GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**.
4. Passado um minuto fica disponível em **https://evorawebxr.github.io/EvoraWebXR/** (com HTTPS).

O ficheiro `.nojekyll` faz o GitHub Pages servir os ficheiros tal como estão.
Limites: ficheiros até 100 MB e site até 1 GB — os modelos ficam muito abaixo disso.

### Alternativas gratuitas

- **Cloudflare Pages** — CDN muito rápida, permite repositório privado. *Workers & Pages → Create → Pages → ligar ao GitHub*, sem comando de build, pasta de saída `/`.
- **Netlify** — arrastar a pasta do projeto para <https://app.netlify.com/drop>.

## Atualizar o modelo

No Blender, exportar o objeto escalado a 0,02 (1:50), com a base em z = 0:

- **glTF Binary (.glb)**: Compressão Draco ligada, formato de imagem WebP, texturas a 2048 px.
- **USD (.usdz)**: *Convert Orientation* (Y para cima, −Z para a frente), *USDZ Texture Downsampling* 2048.

Substituir os ficheiros em `models/` com os mesmos nomes.
