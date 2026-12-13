<img src="content/logo.svg" width="56" alt="">

# Creator Studio

## [Open Creator Studio for free](https://mathidorlenc-lang.github.io/creator-studio/)

**[Download the Windows app](https://github.com/mathidorlenc-lang/creator-studio/releases/download/v0.8.1/Creator-Studio-Portable.zip)** · **[Download all three skills](https://github.com/mathidorlenc-lang/creator-studio/releases/download/v0.8.1/Creator-Studio-Skills.zip)**

No installation or GitHub account required on the web. The portable Windows x64 ZIP is unsigned. Respect Windows security warnings.

[Français](README.md) · [MIT licence](LICENSE) · [Content rights](content/RIGHTS.md) · [Security review, in French](docs/SECURITY-AUDIT.md)

Creator Studio is a free planning and learning workspace for AI-assisted narrative video. Write a script, develop characters, break a story into shots and prepare reusable prompts. Create your images, clips and voices in external services. Creator Studio produces text only.

![Creator Studio home screen](docs/home-en.png)

## 0.8.1 · Start here

Use ChatGPT to develop scripts, shots and images on its own site. Animate with Grok and edit in CapCut. Use ElevenLabs only for narration or voice repairs. Gemini is an alternative for images and Claude for writing. Consider Google Flow for available credits or Seedance 2.5 for complex shots if budget permits. Each chapter offers a collapsed Go further workshop.

Copy the [Master Prompt](content/director/master-en.md) or explore the three specialist skills directly on the web. The free six-chapter course, assistant and project tools are also available. Start your script with just a project name. Link characters, scenes, stills and motion prompts in the project tabs. Visit Styles and prompts for Jack’s character sheet and a Prism Glass family scene with their full original prompts. The three original TikTok skills are available in French with supporting files. Read, combine, copy or download them. The tutor selects up to six local resources based on the open lesson and question. Review its selection and the project context before sharing.

**Web** works without a Studio account. Use external mode to copy a brief into ChatGPT, Claude, Gemini or another assistant. Attach images yourself if needed, then optionally paste the answer back. Projects live in this browser. Export them as JSON before clearing site data or changing devices. There is no automatic cloud sync.

**Windows x64** stores projects and reference files on disk. Extract the entire Creator-Studio-Portable.zip and run portable/electron.exe, when Windows allows it. Windows application control blocked the unsigned 0.8.1 installer on the test machine. These builds are unsigned. Respect OS warnings and check the package against SHA256SUMS.txt. The installer still requires testing on a clean Windows profile.

On Windows, in Settings, eligible accounts can use [Sign in with ChatGPT](https://developers.openai.com/siwc/token-sharing-open-source) for integrated text generation. Available models and usage depend on the account. Review each request before submitting. Selected context and attachments go to the provider. The app does not pay for external generations. Each service sets its own pricing, rights and usage limits.

The live Windows assistant test for 0.8.1 is pending. The [current licences](content/RIGHTS.md) supersede the draft notices in the portable archive.

## Community

Download the three original folders as one ZIP or copy their instructions and Markdown references together from Skills. Individual downloads are still available. Use the footer to star the repository, give feedback in English or French, contribute or share the public site. No usage analytics. See the [version history](CHANGELOG.md) and [public link configuration](content/brand.json).

## Development

Use Node.js 24 and npm. ZIP packaging uses tar.exe on Windows and zip on Linux or macOS. On Windows, install NSIS 3 or set MAKENSIS to the path of makensis.exe. Run `npm ci`, `npm test`, `npm run build` and `npm run smoke`. Start Electron with `npm start`. Build the static site with `npm run build:web` and serve web-dist over HTTP using `npm run preview:web`. With Chrome installed, run `npm run test:web` in another terminal. UI tests use the clipboard. Run `npm run dist` for Windows packages.

Read [contribution guidelines](CONTRIBUTING.md) and [security guidance](SECURITY.md). Include the version, OS, reproduction steps and expected behaviour in issue reports. Never share credentials, private conversations or project files. Check [third-party notices](THIRD_PARTY_NOTICES.txt) before redistribution. Code is MIT licensed. Skills, prompts and courses are licensed under CC BY 4.0 to the extent of rights held. Illustrations and logo are reserved.
