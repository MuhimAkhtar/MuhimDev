# 🌌 Anti-Gravity Cyber Chamber — Developer Portfolio

A premium, cinematic, ultra-immersive 3D developer portfolio and AI Twin command center designed for software engineering students. Styled as an **Anti-Gravity Cyber Chamber** and built with a high-performance vanilla 3D stack.

🔗 **Live Demo:** *[Add your deployed Vercel link here]*
🔗 **GitHub Repository:** [github.com/MuhimAkhtar/MuhimDev](https://github.com/MuhimAkhtar/MuhimDev)

---

## 🚀 Key Features

*   **🎬 Cinematic Terminal Boot Sequence:** Plays on page load with a typewriter terminal effect and loading progress bar sequencing into the 3D space.
*   **🛸 Anti-Gravity Pod Hero Section:** A floating 3D avatar plane displaying an AI-generated techwear engineer silhouette in a custom-shader holographic frame, surrounded by orbiting glassmorphism data panels and neon scan rings.
*   **🌲 DSA Sandbox (BST Simulator):** Interactive canvas-rendered Binary Search Tree with parent-child relationship tooltips, pathfinding visualizer, and an integrated C++ code editor highlighting corresponding lines of code.
*   **📑 CampusConnect Pod:** Flip-card showing complete project architecture flow (Python Flask → MongoDB → Vercel → Cloudflare) utilizing animated SVG data paths.
*   **🔐 Digital Diary Vault:** Numeric keypad simulation that triggers a progressive Matrix-style character decryption sequence to unlock and reveal Java Swing OOP code structure.
*   **⚡ Low-Gravity Tech Tokens:** 15 interactive floating skill tokens (Python, C++, Java, Cloudflare, DSA, etc.) simulated using canvas boundary collision physics and cursor flick repulsion forces.
*   **🤖 Muhim.AI Chatbot:** A digital clone chatbot backend integrated with the Gemini API (using the stable `gemini-flash-latest` model) acting as a direct representative.
*   **🔄 Dual-Read Mode:** A togglable view that dynamically switches the portfolio between a high-performance 3D scene (Human Mode) and a clean semantic HTML structure (AI Mode) optimized for SEO crawlers and readability.

---

## 🛠️ Technology Stack

*   **3D Engine:** Three.js (WebGLRenderer, FogExp2, EffectComposer, UnrealBloomPass)
*   **Animation:** GSAP (ScrollTrigger, timelines, staggered fades)
*   **Physics & Logic:** Custom Canvas 2D Physics engine (elastic collisions, vector repulsion)
*   **AI Backend:** Google Gemini API (`gemini-flash-latest`)
*   **Scaffolding & Build Tools:** Vite, ES Modules, Vanilla CSS (60+ design variables)

---

## 📂 Project Structure

```
portfolio/
├── public/
│   └── avatar.png           # AI generated avatar asset
├── src/
│   ├── modules/
│   │   ├── bootSequence.js  # GSAP Terminal boot sequence logic
│   │   ├── sceneManager.js  # Three.js core renderer & post-processing
│   │   ├── particles.js     # Ethereal floating background star field
│   │   ├── heroSection.js    # Holographic frame avatar & orbiting panels
│   │   ├── projectPods.js   # CampusConnect flip & Digital Diary decrypt
│   │   ├── dsaSandbox.js    # Interactive BST canvas & code editor
│   │   ├── techTokens.js    # Low-gravity physics token canvas simulation
│   │   ├── chatbot.js       # Gemini API twin integration
│   │   └── modeToggle.js    # Human/AI view state switcher
│   ├── styles/
│   │   └── main.css         # Styling system & custom UI variables
│   └── main.js              # Orchestrator & GSAP scroll triggers
├── index.html               # Semantic HTML & schema.org JSON-LD metadata
├── vite.config.js           # Build settings & modular chunk optimization
└── .gitignore               # Ignored folders (.env, node_modules)
```

---

## ⚙️ Local Development

Clone the project:
```bash
git clone https://github.com/MuhimAkhtar/MuhimDev.git
cd MuhimDev
```

Install dependencies:
```bash
npm install
```

Configure your environment variables:
Create a `.env` file in the root directory and add your Google AI Studio API key:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

Start the development server:
```bash
npm run dev
# Server runs at http://localhost:3000
```

---

## 🌐 Deployment (Vercel)

1. Go to **[Vercel](https://vercel.com/)** and import your repository `MuhimDev`.
2. In the project settings, add the Environment Variable:
   * **Key:** `VITE_GEMINI_API_KEY`
   * **Value:** *Your Gemini API Key*
3. Click **Deploy**.
