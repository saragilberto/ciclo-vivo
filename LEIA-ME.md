# Ciclo Vivo — app para celular

Este pacote tem três formas de levar o jogo ao celular. A primeira serve para Android e iPhone e não custa nada.

## 1. App pela web (PWA): Android e iPhone

A pasta `www/` é o jogo completo: funciona sem internet depois de aberto uma vez, tem ícone próprio e abre em tela cheia.

**Publicar:** coloque o conteúdo de `www/` em qualquer endereço HTTPS. Opções:
- **GitHub Pages (automático):** suba este projeto para um repositório no GitHub, vá em *Settings → Pages → Source: GitHub Actions*. A cada `push` na `main`, o workflow `pages.yml` publica o jogo em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
- **Seu próprio site:** envie a pasta `www/` para uma subpasta (ex.: `seusite.com.br/ciclovivo/`) pelo gerenciador de arquivos da hospedagem.

**Instalar no celular:**
- **Android (Chrome):** abrir o link → menu ⋮ → *Instalar app* (ou *Adicionar à tela inicial*).
- **iPhone (Safari):** abrir o link → botão Compartilhar → *Adicionar à Tela de Início*.

**Atualizar o jogo:** troque os arquivos e aumente a versão em `www/sw.js` (`ciclovivo-v1` → `ciclovivo-v2`). Os celulares pegam a versão nova na próxima vez que abrirem com internet.

> O progresso fica guardado no celular. No iPhone, o app instalado tem armazenamento separado do Safari. Para levar o progresso de um para o outro, use o botão **💾 Progresso** e o código.

## 2. APK para Android

O workflow `android.yml` compila o APK no próprio GitHub, sem precisar instalar Android Studio.

1. Suba este projeto para um repositório no GitHub (a pasta `android/` já está pronta).
2. A cada `push` na `main`, abra a aba **Actions → Gerar APK do Ciclo Vivo** e baixe o artefato `ciclo-vivo-apk`.
3. Sem chave configurada, sai um **APK de teste** (`ciclo-vivo-teste.apk`), bom para testar no seu próprio celular.

### APK oficial, assinado com a sua chave

Desde 30/09/2026, celulares Android certificados no Brasil exigem que o app esteja registrado por um **desenvolvedor verificado**. Para distribuir às crianças:

1. Gere a chave uma única vez (precisa do Java instalado) e **guarde em lugar seguro**. Sem ela, não dá para atualizar o app depois:
   ```
   keytool -genkeypair -v -keystore ciclovivo.jks -alias ciclovivo -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Converta para texto: `base64 -w0 ciclovivo.jks > ciclovivo.b64` (no macOS: `base64 -i ciclovivo.jks -o ciclovivo.b64`).
3. No GitHub: *Settings → Secrets and variables → Actions*, crie:
   - `CV_KEYSTORE_BASE64`: conteúdo de `ciclovivo.b64`
   - `CV_KEYSTORE_PASSWORD`: senha da keystore
   - `CV_KEY_ALIAS`: `ciclovivo`
   - `CV_KEY_PASSWORD`: senha da chave
4. Rode o workflow de novo: sai `ciclo-vivo.apk` assinado.
5. Faça a verificação de desenvolvedor no **Android Developer Console** (para distribuir fora da Play Store) ou no **Play Console**, e registre o pacote `br.com.ciclovivo.app` enviando esse APK assinado.

**Antes da primeira versão oficial:** troque o identificador `br.com.ciclovivo.app` em `capacitor.config.json` e `android/app/build.gradle` por um domínio seu (ex.: `br.com.sh3.ciclovivo`). Depois de publicado, ele não pode mudar.

**Novas versões:** aumente `versionCode` e `versionName` em `android/app/build.gradle`.

## 3. iPhone pelo Xcode

O projeto iOS já está em `ios/`, com ícone, tela de abertura e tela travada em retrato.

No Mac (precisa de Xcode e Node 22):
```
git clone https://github.com/saragilberto/ciclo-vivo.git
cd ciclo-vivo
npm ci
npm run ios
```
No Xcode: target **App → Signing & Capabilities** → marcar *Automatically manage signing* → **Team**: seu Apple ID → **Bundle Identifier** único (ex.: `br.com.saracgpereira.ciclovivo`). Conecte o iPhone, escolha-o na barra superior e aperte ▶ (⌘R).

Com Apple ID gratuito, o app instalado vale por 7 dias e só no seu aparelho. Para turmas, use o PWA (item 1) ou TestFlight, que exige o Apple Developer Program.

## Desenvolvimento

- O motor do jogo (regras, fases) fica em `src/engine.js`. Depois de mudar, rode `npm run build` para copiá-lo para `www/index.html`.
- `npm test` confere que todas as fases têm solução dentro do par e que os atalhos falham.
- Ao publicar uma versão nova do jogo, aumente o número em `www/sw.js`.

## Estrutura

```
src/engine.js        motor determinístico e as 16 fases
tests/test.js        testes das fases e das soluções das dicas
scripts/build.py     injeta o motor no www/index.html
www/                 o jogo (HTML único + fontes + ícones + manifest + service worker)
android/             projeto Android gerado pelo Capacitor 8
ios/                 projeto iOS (Swift Package Manager)
capacitor.config.json
.github/workflows/   android.yml (APK) e pages.yml (site/PWA)
```
