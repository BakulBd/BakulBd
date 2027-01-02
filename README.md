<p>
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/hero-mobile-dark.svg">
    <source media="(max-width: 600px)" srcset="./assets/hero-mobile-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg">
    <img src="./assets/hero-light.svg" width="100%" alt="Bakul Ahmed, Software Engineer and AI Researcher. Real-time web apps, developer tools, and research on AI-generated code.">
  </picture>
</p>

<p align="center">
  <a href="https://www.bakul.tech"><img src="./assets/btn-portfolio.svg" height="38" alt="Portfolio"></a>
  <a href="https://www.bakul.tech/Bakul_Ahmed_CV.pdf"><img src="./assets/btn-cv.svg" height="38" alt="Download CV"></a>
  <a href="https://www.linkedin.com/in/cyberbokul"><img src="./assets/btn-linkedin.svg" height="38" alt="LinkedIn"></a>
  <a href="mailto:that.bakul@gmail.com"><img src="./assets/btn-email.svg" height="38" alt="Email"></a>
</p>

I build real-time web apps and study how developers understand, test and repair AI-generated code. I'm a Computer Science and Engineering student at **Green University of Bangladesh** in Dhaka (CGPA **3.96/4.00**, expected graduation October 2027), and I lead the **Green University Computer Club** as General Secretary.

**I'm open to internships, research collaborations and open-source work.**

## Open source

My [merged SHAP fix](https://github.com/shap/shap/pull/5474) restored separate explanations for each class in multiclass LightGBM models when TreeExplainer uses background data. On 2,974 Bengali examples from [MASSIVE](https://huggingface.co/datasets/AmazonScience/massive), all 53,532 reconstructed class scores matched LightGBM within `1e-5`.

I also contributed merged fixes for [operator precedence in rope](https://github.com/python-rope/rope/pull/1090), [move numbering in python-chess](https://github.com/niklasf/python-chess/pull/1258) and [disabled form controls in mechanize](https://github.com/python-mechanize/mechanize/pull/115).

**Open proposals using Bengali data**

- [Hugging Face Datasets](https://github.com/huggingface/datasets/pull/9412) — The proposed change cut median time for a batched word count on 11,514 shuffled rows from 1.882 s to 0.174 s. Output was byte-identical. Peak memory rose by 12 MiB.
- [EleutherAI LM Evaluation Harness](https://github.com/EleutherAI/lm-evaluation-harness/pull/5039) — When a token spans the prompt boundary, evaluation can skip part of the answer. With Qwen3’s tokenizer, the proposed fix correctly reconstructed all 2,984 deliberate splits inside Bengali words, up from 1,751.

## Featured projects

### [OpenKey](https://openkey-alpha.vercel.app)

<a href="https://openkey-alpha.vercel.app"><img src="./assets/projects/openkey.webp" width="400" align="left" alt="A compact mechanical keyboard lit from turquoise through violet to coral"></a>

Set up your keyboard in the browser: remap keys, record macros and paint per-key lighting. There is nothing to install and no account. No keyboard at hand? Try a simulated one.

*TypeScript · React · WebHID*

**[Open the app](https://openkey-alpha.vercel.app)** · [Source](https://github.com/BakulBd/OpenKey)

<br clear="all">

### [Web Game Platform](https://www.hdgame.me)

<a href="https://www.hdgame.me"><img src="./assets/projects/web-game.webp" width="400" align="left" alt="Two cars racing on a neon mountain road"></a>

Three multiplayer 3D games on one shared physics engine. Client prediction keeps steering responsive while the server checks every move.

*Next.js · Three.js · Colyseus · Docker*

**[Play](https://www.hdgame.me)** · [Source](https://github.com/BakulBd/web-game) · [How it works](https://www.bakul.tech/blog/multiplayer-netcode-prediction-reconciliation)

<br clear="all">

### [Epistemic Guard](https://github.com/BakulBd/epistemic-guard)

<a href="https://github.com/BakulBd/epistemic-guard"><img src="./assets/projects/epistemic-guard.webp" width="400" align="left" alt="An illuminated code editor with an AI symbol"></a>

A VS Code extension that asks learners to explain AI-generated code before merging it, then repair a bug without help. It is the software behind the first study below.

*TypeScript · VS Code API · LLM*

**[Source](https://github.com/BakulBd/epistemic-guard)** · [Why it matters](https://www.bakul.tech/blog/epistemic-debt-ai-generated-code)

<br clear="all">

### More projects

<p>
  <a href="https://ludo.cloudclone.io"><img src="./assets/projects/orbit-ludo.webp" width="32%" alt="Orbit Ludo: play 3D Ludo with friends"></a>
  <a href="https://github.com/BakulBd/OpenApply"><img src="./assets/projects/openapply.webp" width="32%" alt="OpenApply BD: a job application tracker with a breakdown of job fit"></a>
  <a href="https://github.com/BakulBd/GreenGuardian"><img src="./assets/projects/green-guardian.webp" width="32%" alt="Green Guardian: online exams and proctoring"></a>
</p>

- **[Orbit Ludo](https://github.com/BakulBd/ludo)** ([play](https://ludo.cloudclone.io)): 3D Ludo in English or Bangla, in private online rooms, on Discord or offline. *TypeScript, WebGL, WebSocket*
- **[OpenApply BD](https://github.com/BakulBd/OpenApply)**: a Linux app that explains how well a vacancy fits and drafts a CV from verified facts. *Python, GTK 4*
- **[Green Guardian](https://github.com/BakulBd/GreenGuardian)** ([how it works](https://www.bakul.tech/blog/serverless-ai-proctoring-webrtc-firestore)): an online exam platform I helped build, with live monitoring and grades suggested by AI. *Next.js, Firebase, TensorFlow.js*
- **[ContextGuard](https://github.com/BakulBd/ContextGuard)**: webcam monitoring that runs locally and checks each written report against recorded evidence. *Python, FastAPI*
- **[CodeRelay](https://github.com/BakulBd/CodeRelay)**: a VS Code extension that hands an interrupted AI coding task to another provider without repeating finished edits. *TypeScript*

<details>
<summary>Earlier and smaller projects</summary>

- **[TeleFlow](https://github.com/BakulBd/TeleFlow)**: a dashboard for Telegram community managers to coordinate member onboarding. *FastAPI, Next.js, PostgreSQL*
- **[Algorithms Visualizer](https://github.com/BakulBd/algorithms-visualizer)** ([demo](https://visualizers2025.vercel.app)): sorting algorithms step by step, and Huffman trees built from your own text. *JavaScript, React*
- **[RainGuard](https://github.com/BakulBd/RainGuard)**: an ESP32 sensor that sends a Telegram alert when rain starts. *C++*

</details>

## Research

- **Do people understand the code AI writes for them?** [Epistemic Guard](https://github.com/BakulBd/epistemic-guard) reproduces the Explanation Gate and experiment design from [Sankaranarayanan (2026)](https://arxiv.org/abs/2602.20206). The software is built. No study data has been collected yet.
- **How much does feature scaling matter?** On the UCI Dry Bean dataset, scaling raised mean weighted F1 from **0.724 to 0.923** for KNN and from **0.761 to 0.897** for Gaussian Naive Bayes, using repeated cross-validation and fixed settings. [Code, results and limitations](https://github.com/BakulBd/dry-bean-scaling-study)

## Tech stack

- **Languages:** TypeScript, Python, JavaScript, C++, Java
- **Web and desktop:** React, Next.js, Three.js, WebGL, WebHID, Tailwind CSS, GTK 4
- **Backend and data:** Node.js, Colyseus, WebSocket, FastAPI, PostgreSQL, SQLite, Firebase
- **Machine learning:** scikit-learn, TensorFlow.js, LLM integration
- **Infrastructure:** Docker, Linux, GitHub Actions

## Latest writing

<!--START_SECTION:posts-->
- [Hostinger KVM 4 Malaysia VPS Benchmark: AMD EPYC, 5.7 GB/s NVMe, and 6ms to Singapore](https://www.bakul.tech/blog/hostinger-kvm4-malaysia-vps-benchmark) · 16 Nov 2026
- [Making a 3D multiplayer game feel like zero ping](https://www.bakul.tech/blog/multiplayer-netcode-prediction-reconciliation) · 25 Sept 2026
- [Do we actually understand the code the model wrote?](https://www.bakul.tech/blog/epistemic-debt-ai-generated-code) · 22 Sept 2026
<!--END_SECTION:posts-->

## Leadership and recognition

- **General Secretary**, Green University Computer Club, since March 2026. I also [contribute to the club's website](https://github.com/GreenUniversityComputerClub/gucc/pulls?q=is%3Apr+is%3Amerged+author%3ABakulBd)
- **Student Mentor**, Department of Artificial Intelligence and Data Science, since October 2025
- **Vice-Chancellor's Award** for academic performance in six semesters
- **[Guru of the Day](https://www.webguruawards.com/certificate/gotd/bakul-ahmed-software-engineer-ai-researcher)**, Web Guru Awards, October 2026, for the design of [bakul.tech](https://www.bakul.tech)

## GitHub at a glance

<!--START_SECTION:stats-->
<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/stats-mobile-dark.svg">
  <source media="(max-width: 600px)" srcset="./assets/stats-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/stats-dark.svg">
  <img src="./assets/stats-light.svg" width="100%" alt="935 contributions, past year; 124 active days, past year; 35 original public repos; 42 PRs merged elsewhere; TypeScript 76.5%; Python 10.2%; JavaScript 3.4%; C++ 3.4%; Java 2.8%; Other 3.6%">
</picture>
<!--END_SECTION:stats-->

*Merged PRs include my university club's website. Language shares leave out markup, notebooks and build files.*

## Get in touch

Have an internship, research question or project in mind? Email **[that.bakul@gmail.com](mailto:that.bakul@gmail.com)** or message me on **[LinkedIn](https://www.linkedin.com/in/cyberbokul)**.
