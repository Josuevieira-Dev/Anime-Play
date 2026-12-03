# Anime Play

Aplicativo pessoal para descobrir animes e acessar serviços oficiais de streaming.

## Plataformas
- Web responsiva
- Android nativo via Capacitor

## Recursos iniciais
- Catálogo informativo via AniList
- Busca por título e gênero
- Favoritos locais
- Links para serviços oficiais
- Interface adaptada para celular, tablet e computador

## Executar
Requer Node.js 20+.

```bash
npm install
npm run dev
```

## Preparar APK Android
Requer Android Studio e JDK compatível.

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

No Android Studio, use **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

O catálogo AniList fornece metadados, não episódios. O app não hospeda nem extrai vídeos protegidos; a reprodução deve ocorrer em serviços oficiais ou fontes autorizadas. A disponibilidade de dublagem e legendas depende do serviço e da região.

Application ID: `br.com.animeplay.app`
