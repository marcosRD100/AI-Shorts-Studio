# Public web deployment

The repository can publish its Vite frontend to GitHub Pages using
`.github/workflows/deploy-pages.yml`.

## One-time repository setting

El workflow comprueba si Pages ya está habilitado. Si no lo está, deja una advertencia y omite el paso de despliegue en lugar de fallar. Esta activación solo puede hacerla alguien con permisos de administrador del repositorio.

1. Open the repository Settings.
2. Select Pages.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main` or run **Deploy AI Shorts Studio to GitHub Pages** from Actions.

The expected site URL is:

`https://marcosRD100.github.io/AI-Shorts-Studio/`

GitHub assigns the final Pages URL after the first successful deployment.

## Use it from a phone\n\nAfter the first successful Pages deployment, open the site URL on Android in Chrome. Use the browser menu (⋮) and choose **Install app** or **Add to Home screen**. On iPhone, open the site in Safari, tap **Share**, then **Add to Home Screen**. The app layout adapts to small screens, and you can select videos from your phone's gallery.\n\nPhone browsers have less available memory than many computers. Full HD editing/export can be slow or fail for long or large files; try short clips and keep the browser open while exporting.\n\n## What the public site can do

The public static site can load the React interface and use browser-side features:
video import/preview, local editing/export where the browser supports it, storyboard planning,
and procedural 2D/3D scenes.

## What is not hosted by GitHub Pages

GitHub Pages is static hosting. It does not run the Express server, FFmpeg/HyperFrames,
Piper, or ComfyUI. The public build deliberately blocks calls to the local API so a visitor's
browser will not try to contact a service on their own computer. The corresponding controls
will report that a private backend is required.

Real prompt-to-video generation, remote job queues, server-side MP4 rendering, and hosted
voice generation need a separately deployed backend and compatible model services. Do not
place API keys, OAuth secrets, model files, or private credentials in the frontend or GitHub
repository. A free static Pages site does not make GPU video generation free or provide a
persistent GPU server.

For the complete local setup on Windows, see [WINDOWS_SETUP.md](WINDOWS_SETUP.md).
