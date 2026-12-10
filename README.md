# LionCode — Web Comercial Oficial

Sitio estático oficial de **LionCode** (`https://lioncodepsa.github.io/`), el dongle autónomo OBD-II con Wi-Fi para diagnóstico y telecodificación de vehículos **PSA / Stellantis** (Peugeot, Citroën, DS, Opel/Vauxhall, Toyota ProAce/ProAce City y Fiat Scudo/Doblo).

---

## 🌐 Idiomas y páginas

| Idioma / Sección | Ruta | Archivo |
| :--- | :--- | :--- |
| **Español** (principal) | `/` | `index.html` |
| **Francés** | `/fr/` | `fr/index.html` |
| **Inglés** | `/en/` | `en/index.html` |
| **Alemán** | `/de/` | `de/index.html` |
| **Visor 3D del hardware v3** | `/3d/` | `3d/index.html` |
| **Licencia GPLv3 y Créditos** | `/credits/` | `credits/index.html` |
| **Guía del Cliente (PDF, ES/FR/EN/DE)** | `/docs/LionCode_Guia_Cliente.pdf` | `docs/LionCode_Guia_Cliente.pdf` (+ `_FR`, `_EN`, `_DE`) |

Cada idioma cuenta con textos redactados de forma natural y coherente (sin traducciones literales).

---

## ✨ Qué incluye la web (v3.1)

- **Hero comercial, galería de estudio y vídeo oficial (9:16)**: fotos reales del dongle (`images/producto/`), spot comercial en vídeo (`video/lioncode_spot.mp4`, H.264 + AAC con *faststart* y póster `video/lioncode_spot_poster.jpg`), selector de idiomas persistente y CTAs directos a Telegram (`@lioncodepsa`).
- **Interfaz real del equipo**: mockup móvil interactivo con pestañas (Inicio, 53 ECUs, Mantenimiento y Multimedia) usando imágenes WebP optimizadas (`images/app/*.webp`).
- **Comprobador de compatibilidad por VIN** (`js/site.js`): valida 100 % en local (sin enviar el VIN a ningún servidor) la arquitectura del coche (`AEE2004`, `AEE2010` o `NEA2020`) y el modo de pines OBD automáticos.
- **Identificador visual de pantallas multimedia**: comparativa fotográfica con zoom modal de las 5 pantallas PSA (`SMEG+`, `RCC`, `NAC`, `IVI`, `RD4/RD45`).
- **Catálogo visual de 38 vehículos compatibles**: con filtros interactivos por marca y arquitectura (`images/vehiculos/`).
- **Seguimiento de origen sin cookies (`?ref=` / `?utm_source=`)**: guarda la referencia en `sessionStorage`, la mantiene al cambiar de idioma y la añade discretamente (`[ref:<origen>]`) a los enlaces de Telegram para medir campañas (p. ej. `?ref=tiktok`, `?ref=foro`).
- **Optimización móvil**: todas las imágenes están comprimidas y optimizadas (`WebP` + JPEG progresivo, ~1,76 MB en total para todo el catálogo de imágenes) y sin dependencias externas pesadas ni paso de compilación (*zero build step*).

---

## 📁 Estructura

```text
lioncodepsa.github.io/
├── index.html                  # Español (raíz)
├── fr/index.html               # Francés
├── en/index.html               # Inglés
├── de/index.html               # Alemán
├── 3d/index.html               # Visor 3D interactivo del Hardware v3
├── credits/index.html          # Créditos open-source, Wikimedia Commons y GPLv3
├── css/style.css               # Hoja de estilos principal
├── js/site.js                  # Comprobador VIN, filtros, mockup, lightbox y ?ref=
├── docs/
│   ├── LionCode_Folleto_Funciones.pdf   # Folleto comercial A4 (2 págs., ES + FR/EN/DE)
│   └── LionCode_Guia_Cliente.pdf        # Guía visual completa (24 págs. ES, 25 FR, 22 EN, 23 DE)
├── video/
│   ├── lioncode_spot.mp4       # Spot comercial oficial 9:16 (H.264 + AAC faststart)
│   └── lioncode_spot_poster.jpg
└── images/
    ├── logo.png, logo_full.png, logo_icon.png
    ├── producto/               # Fotos de estudio del dispositivo
    ├── app/                    # Capturas WebP de la interfaz embebida
    ├── radios/                 # Fotos de sistemas multimedia PSA
    └── vehiculos/              # 38 vehículos compatibles
```

---

## 🚀 Publicación y contacto

- **Hosting**: GitHub Pages automático desde la rama `main` en **https://lioncodepsa.github.io/**
- **Código fuente del firmware (GPLv3)**: https://github.com/lioncodepsa/lioncode-firmware
- **Contacto**: Telegram [@lioncodepsa](https://t.me/lioncodepsa) · TikTok [@lioncodepsa](https://www.tiktok.com/@lioncodepsa) · Email `lioncodepsa@proton.me`
