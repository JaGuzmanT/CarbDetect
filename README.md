# CarboScan AI v1.0.3 :microscope:

<div align="center">

[![Version](https://img.shields.io/badge/Version-1.0.3-9e1955.svg?style=for-the-badge)](https://github.com/JaGuzmanT/CarbDetect) [![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/) [![Coolify](https://img.shields.io/badge/Coolify-Deploy_Ready-6B21A8?style=for-the-badge)](https://coolify.io/) [![Python](https://img.shields.io/badge/Python-3.11+-blue.svg?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/downloads/) [![Flask](https://img.shields.io/badge/Flask-3.1.3-000000.svg?style=for-the-badge&logo=flask)](https://flask.palletsprojects.com/) [![OpenVINO](https://img.shields.io/badge/OpenVINO-FP16_CPU-0068B5?style=for-the-badge)](https://docs.openvino.ai/) [![OpenCV](https://img.shields.io/badge/OpenCV-Headless-5C3EE8.svg?style=for-the-badge&logo=opencv&logoColor=white)](https://opencv.org/) [![License](https://img.shields.io/badge/License-MIT-165b40?style=for-the-badge)](LICENSE)

**Web platform for automated concrete carbonation detection on images and videos**

*From phenolphthalein-stained concrete specimens to lightweight OpenVINO FP16 YOLOv8 detection, interactive carbonation simulation, and reproducible CSV reports*

> :tada: **New in v1.0.3 (2027)**: Concrete & Phenolphthalein visual identity, bilingual **ES / EN** switcher, native **Light/Dark** theme, interactive **Carbonation Front Simulator**, **OpenVINO FP16** CPU inference (`-49 %` RAM, zero PyTorch in Docker), clipboard paste (`Ctrl+V`), **Download Result** & **Export CSV**, privacy/cookies/terms (`/legal`), and hardened non-root **Docker / Coolify** packaging.

</div>

---

## :clipboard: Table of Contents
- [Overview](#star2-overview)
- [Features](#sparkles-features)
- [Installation & Coolify Deployment](#package-installation--coolify-deployment)
- [API Documentation](#gear-api-documentation)
- [Project Architecture & Data Storage](#open_file_folder-project-architecture--data-storage)
- [Performance & Security Highlights](#shield-performance--security-highlights)
- [Research Team](#scientist-research-team)
- [Institutional Partners & Acknowledgments](#handshake-institutional-partners--acknowledgments)
- [Scientific References](#books-scientific-references)
- [Citation & License](#memo-citation--license)
- [FAQ](#speech_balloon-faq)

---

## :star2: Overview

**CarboScan AI v1.0.3** is a Flask and OpenVINO web platform engineered at the **Universidad Michoacana de San Nicolás de Hidalgo (UMSNH)** and **SIIIA MATH** to automate the detection of carbonation in concrete structures across **high-resolution images and inspection videos**.

Traditional carbonation inspections spray phenolphthalein on concrete cores and estimate colorless (carbonated, `pH < 9.5`) vs. magenta (healthy alkaline, `pH ≥ 9.5`) zones manually. CarboScan AI applies a fine-tuned **YOLOv8** detector (`mAP@0.5 > 92 %`) exported to **OpenVINO FP16**, running asynchronously on CPU-only servers with H.264 video transcoding via `ffmpeg`.

This platform accompanies the **ConcreteCARB** dataset publication in *Data in Brief* (Elsevier, 2026).

---

## :sparkles: Features

- **:microscope: Multi-Media OpenVINO FP16 Detection**: Detects `Carbonated_concrete` and `No_carbonated_concrete` on static images (`JPG`, `PNG`, `WEBP`) and videos (`MP4`, `AVI`, `MOV`) up to `100 MB`.
- **:zap: Lightweight Production Engine**: Pure `openvino` + `opencv-python-headless` + `numpy` inference (no PyTorch or CUDA required in production Docker), cutting RAM by **49 %** (`~449 MB` RSS) and speeding up CPU inference **1.6×**.
- **:test_tube: Interactive Concrete Carbonation Lab**: Built-in SVG cross-section simulator illustrating CO₂ diffusion (`Ca(OH)₂ + CO₂ → CaCO₃ + H₂O`), Fick’s square-root depth progression (`d_c = k · √t`), phenolphthalein pH shift, and steel rebar depassivation risk.
- **:computer_mouse: Flexible Input & Export**: Drag-and-drop upload, direct clipboard paste (`Ctrl+V`), comparative specimen gallery (`/demos`), one-click **Download Result**, and sanitized **Export CSV**.
- **:globe_with_meridians: Bilingual & Accessible UI**: Instant **Spanish / English** toggle, derived **Light / Dark** theme, `prefers-reduced-motion` support, responsive mobile/desktop layout, and transparent Privacy/Cookies/Terms page (`/legal`).
- **:shield: VPS & Coolify Hardening**: `ProxyFix` (Traefik-aware), non-root `appuser` container, HTTP security headers, automatic file retention cleanup (`48 h` images / `24 h` videos), and `GET /health` liveness endpoint.

---

## :package: Installation & Coolify Deployment

### :computer: Local Development

```bash
git clone https://github.com/JaGuzmanT/CarbDetect.git
cd CarbDetect
python -m venv venv
# Windows: venv\Scripts\activate
# Linux/macOS: source venv/bin/activate
pip install -r requirements-prod.txt
python app.py
```

Open `http://127.0.0.1:1616/`.

### :whale: Docker Deployment

```bash
docker build -t carboscan-ai:1.0.3 .
docker run -d \
  --name carboscan-ai \
  -p 1616:1616 \
  -v carboscan_data:/app/data \
  -e OPENVINO_THREADS=2 \
  -e VIDEO_FRAME_STRIDE=2 \
  carboscan-ai:1.0.3
```

### :cloud: Hostinger VPS Deployment via Coolify

1. In **Coolify**, create an Application linked to `JaGuzmanT/CarbDetect` (branch `main`).
2. **Build Pack**: `Dockerfile` (root `/Dockerfile`).
3. **Ports Exposes**: `1616` (routed via Traefik HTTPS).
4. **Healthcheck**: `GET /health` on port `1616` (returns `{"backend": "openvino", "model_loaded": true, "status": "ok", "version": "1.0.3"}`).
5. **Persistent Storage**: mount a Coolify volume at `/app/data` to persist `stats.json`, cleanup logs, and backups outside `/static/`.
6. **Optional Environment Variables**:
   - `OPENVINO_THREADS=2` — caps CPU threads on shared VPS cores.
   - `MAX_INFERENCE_WORKERS=1` — limits concurrent video/image background workers.
   - `VIDEO_FRAME_STRIDE=2` — analyzes every *N*-th video frame on CPU while carrying detections smoothly across intermediate frames.
   - `ENABLE_BACKUP=true` — toggles pre-deletion backups inside `/app/data/backups`.

---

## :gear: API Documentation

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | `GET` | Main workspace, interactive carbonation simulator, and upload panel |
| `/demos` | `GET` | Validated ConcreteCARB gallery with side-by-side / single view switcher |
| `/about` | `GET` | Scientific methodology, Core Researchers, Collaborators, publications & BibTeX |
| `/legal` | `GET` | Privacy notice, local storage / cookies policy, and terms of use |
| `/upload` | `POST` | Validates and queues an image or video (`multipart/form-data`, field `imagen`) |
| `/status/<task_id>` | `GET` | Polls asynchronous inference progress and quantitative detections |
| `/api/stats` | `GET` | Returns thread-safe aggregated usage metrics |
| `/health` | `GET` | Service liveness, version (`1.0.3`), and active backend status (`openvino`) |

---

## :open_file_folder: Project Architecture & Data Storage

```text
CarbDetect/
├── app.py                        # Flask routes, ProxyFix, security headers, async ThreadPoolExecutor
├── config.py                     # Centralized config & env var overrides (APP_VERSION = 1.0.3)
├── Dockerfile                    # Non-root Python 3.11-slim + ffmpeg + Gunicorn production image
├── .dockerignore                 # Excludes dev venvs, caches & temporary files from Docker builds
├── requirements-prod.txt         # Ultra-lean production deps (OpenVINO + OpenCV headless, no PyTorch)
├── model/
│   └── best_l3_openvino_model/   # Exported YOLOv8 OpenVINO FP16 IR weights (.xml, .bin, metadata.yaml)
├── services/
│   ├── detector.py               # Multi-backend detector (OpenVINO FP16, ONNX Runtime, PyTorch fallback)
│   ├── cleanup.py                # Automated retention service (48h images, 24h videos)
│   └── stats.py                  # FileLock-protected visitor telemetry stored in DATA_DIR
├── static/
│   ├── css/carboscan.css         # Concrete & Phenolphthalein design tokens, GPU motion & responsive grid
│   ├── js/i18n.js                # Deterministic ES / EN bilingual dictionary
│   ├── js/app.js                 # Theme sync, language toggle, mobile nav, IntersectionObserver & banner
│   └── Images/                   # Brand assets, ConcreteCARB demo samples, team portraits & partner logos
├── templates/                    # Jinja2 views (base, index, demos, about, legal)
├── tests/                        # Unit tests (test_cleanup, test_detector, test_stats)
└── data/                         # Runtime persistent data (stats.json, backups/, cleanup_service.log)
```

---

## :shield: Performance & Security Highlights

| Dimension | Implementation |
|-----------|----------------|
| **OpenVINO FP16 Footprint** | Single Gunicorn worker (`--workers 1 --threads 4`), `OPENVINO_THREADS=2`, `~449 MB` RSS (`-49 %` vs PyTorch CPU) and `0.29 s` warm inference |
| **Video Optimization** | Configurable `VIDEO_FRAME_STRIDE` + `ffmpeg` H.264 (`libx264`, `yuv420p`, `faststart`) transcoding for Chrome/Edge/Safari/mobile |
| **Upload & Storage Isolation** | Extension whitelist, `100 MB` limit, UUID filenames, backups and logs stored in `DATA_DIR` outside `/static/` |
| **HTTP & Export Hardening** | `ProxyFix`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, CSV formula sanitization |

---

## :scientist: Research Team

### :busts_in_silhouette: Core Researchers

<table align="center" width="100%" cellspacing="0" cellpadding="8">
  <thead>
    <tr>
      <th align="center" width="130"></th>
      <th align="left">Researcher</th>
      <th align="left">Affiliation</th>
      <th align="left">Contact</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" width="130">
        <img src="static/Images/JAGT1.jpg" alt="Dr. José Alberto Guzmán-Torres" width="92" height="92" style="border-radius: 50%; border: 3px solid #9e1955;">
      </td>
      <td>
        <b>Dr. José Alberto Guzmán-Torres</b> :mexico:<br/>
        <sub>Ph.D. in Physical Engineering Sciences</sub><br/>
        <sub>Engineering Applications &amp; AI</sub>
      </td>
      <td>
        <a href="https://www.siiia.com.mx"><img alt="SIIIA MATH" src="https://img.shields.io/badge/🏢_SIIIA_MATH-0B1B3A?style=for-the-badge"></a><br/>
        <a href="https://www.umich.mx"><img alt="UMSNH" src="https://img.shields.io/badge/🎓_UMSNH-1A3A6B?style=for-the-badge"></a>
      </td>
      <td>
        <a href="mailto:jose.alberto.guzman@umich.mx"><img alt="Email" src="https://img.shields.io/badge/📧_Email-blue?style=for-the-badge"></a><br/>
        <a href="https://orcid.org/0000-0002-9309-9390"><img alt="ORCID" src="https://img.shields.io/badge/ORCID-0000--0002--9309--9390-green?style=for-the-badge&logo=orcid"></a><br/>
        <a href="https://www.researchgate.net/profile/Jose-Guzman-Torres"><img alt="ResearchGate" src="https://img.shields.io/badge/ResearchGate-teal?style=for-the-badge&logo=researchgate"></a><br/>
        <a href="https://www.jatechia.com.mx"><img alt="Website" src="https://img.shields.io/badge/🌐_jatechia.com.mx-0f766e?style=for-the-badge"></a>
      </td>
    </tr>
    <tr>
      <td align="center" width="130">
        <img src="static/Images/dmota.webp" alt="Dr. Francisco Javier Domínguez-Mota" width="92" height="92" style="border-radius: 50%; border: 3px solid #9e1955;">
      </td>
      <td>
        <b>Dr. Francisco Javier Domínguez-Mota</b> :mexico:<br/>
        <sub>Ph.D. in Mathematical Sciences</sub><br/>
        <sub>Applied Math &amp; Finite Differences</sub>
      </td>
      <td>
        <a href="https://www.siiia.com.mx"><img alt="SIIIA MATH" src="https://img.shields.io/badge/🏢_SIIIA_MATH-0B1B3A?style=for-the-badge"></a><br/>
        <a href="https://www.umich.mx"><img alt="UMSNH" src="https://img.shields.io/badge/🎓_UMSNH-1A3A6B?style=for-the-badge"></a>
      </td>
      <td>
        <a href="mailto:francisco.mota@umich.mx"><img alt="Email" src="https://img.shields.io/badge/📧_Email-blue?style=for-the-badge"></a><br/>
        <a href="https://orcid.org/0000-0001-6837-172X"><img alt="ORCID" src="https://img.shields.io/badge/ORCID-0000--0001--6837--172X-green?style=for-the-badge&logo=orcid"></a><br/>
        <a href="https://www.researchgate.net/profile/Francisco-Dominguez-Mota"><img alt="ResearchGate" src="https://img.shields.io/badge/ResearchGate-teal?style=for-the-badge&logo=researchgate"></a>
      </td>
    </tr>
    <tr>
      <td align="center" width="130">
        <img src="static/Images/EMAG.png" alt="Dra. Elia M. Alonso-Guzmán" width="92" height="92" style="border-radius: 50%; border: 3px solid #9e1955;">
      </td>
      <td>
        <b>Dra. Elia M. Alonso-Guzmán</b> :mexico:<br/>
        <sub>Civil Engineering &amp; Construction Materials</sub>
      </td>
      <td>
        <a href="https://www.umich.mx"><img alt="UMSNH" src="https://img.shields.io/badge/🎓_UMSNH-1A3A6B?style=for-the-badge"></a>
      </td>
      <td>
        <a href="https://orcid.org/0000-0002-8502-4313"><img alt="ORCID" src="https://img.shields.io/badge/ORCID-0000--0002--8502--4313-green?style=for-the-badge&logo=orcid"></a>
      </td>
    </tr>
    <tr>
      <td align="center" width="130">
        <img src="static/Images/gtinoco.webp" alt="Dr. Gerardo Tinoco-Guerrero" width="92" height="92" style="border-radius: 50%; border: 3px solid #9e1955;">
      </td>
      <td>
        <b>Dr. Gerardo Tinoco-Guerrero</b> :mexico:<br/>
        <sub>Ph.D. in Physical Engineering Sciences</sub><br/>
        <sub>Numerical Methods &amp; Computation</sub>
      </td>
      <td>
        <a href="https://www.siiia.com.mx"><img alt="SIIIA MATH" src="https://img.shields.io/badge/🏢_SIIIA_MATH-0B1B3A?style=for-the-badge"></a><br/>
        <a href="https://www.umich.mx"><img alt="UMSNH" src="https://img.shields.io/badge/🎓_UMSNH-1A3A6B?style=for-the-badge"></a>
      </td>
      <td>
        <a href="mailto:gerardo.tinoco@umich.mx"><img alt="Email" src="https://img.shields.io/badge/📧_Email-blue?style=for-the-badge"></a><br/>
        <a href="https://orcid.org/0000-0003-3119-770X"><img alt="ORCID" src="https://img.shields.io/badge/ORCID-0000--0003--3119--770X-green?style=for-the-badge&logo=orcid"></a><br/>
        <a href="https://www.researchgate.net/profile/Gerardo-Tinoco-Guerrero"><img alt="ResearchGate" src="https://img.shields.io/badge/ResearchGate-teal?style=for-the-badge&logo=researchgate"></a>
      </td>
    </tr>
    <tr>
      <td align="center" width="130">
        <img src="static/Images/WMM.jpg" alt="Dr. Wilfrido Martínez-Molina" width="92" height="92" style="border-radius: 50%; border: 3px solid #9e1955;">
      </td>
      <td>
        <b>Dr. Wilfrido Martínez-Molina</b> :mexico:<br/>
        <sub>Civil Engineering &amp; Construction Materials</sub>
      </td>
      <td>
        <a href="https://www.umich.mx"><img alt="UMSNH" src="https://img.shields.io/badge/🎓_UMSNH-1A3A6B?style=for-the-badge"></a>
      </td>
      <td>
        <a href="https://orcid.org/0000-0002-3301-4949"><img alt="ORCID" src="https://img.shields.io/badge/ORCID-0000--0002--3301--4949-green?style=for-the-badge&logo=orcid"></a>
      </td>
    </tr>
    <tr>
      <td align="center" width="130">
        <img src="static/Images/Harias.webp" alt="Dr. Heriberto Arias-Rojas" width="92" height="92" style="border-radius: 50%; border: 3px solid #9e1955;">
      </td>
      <td>
        <b>Dr. Heriberto Arias-Rojas</b> :mexico:<br/>
        <sub>Ph.D. in Physical Engineering Sciences</sub><br/>
        <sub>Engineering Physics &amp; Modeling</sub>
      </td>
      <td>
        <a href="https://www.umich.mx"><img alt="UMSNH" src="https://img.shields.io/badge/🎓_UMSNH-1A3A6B?style=for-the-badge"></a>
      </td>
      <td>
        <a href="https://orcid.org/0000-0002-3869-7957"><img alt="ORCID" src="https://img.shields.io/badge/ORCID-0000--0002--3869--7957-green?style=for-the-badge&logo=orcid"></a>
      </td>
    </tr>
  </tbody>
</table>

### :handshake: Collaborators

<table align="center" width="100%" cellspacing="0" cellpadding="8">
  <thead>
    <tr>
      <th align="center" width="110"></th>
      <th align="left">Collaborator</th>
      <th align="left">Role</th>
      <th align="left">Contact</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" width="110">
        <img src="static/Images/gpj.webp" alt="Dra. Gabriela Pedraza-Jiménez" width="76" height="76" style="border-radius: 50%; border: 2px solid #0f766e;">
      </td>
      <td><b>Dra. Gabriela Pedraza-Jiménez</b></td>
      <td><img alt="Collaborator" src="https://img.shields.io/badge/🤝_Collaborator-0f766e?style=for-the-badge"></td>
      <td><a href="mailto:2220157h@umich.mx"><img alt="Email" src="https://img.shields.io/badge/📧_Email-blue?style=for-the-badge"></a></td>
    </tr>
    <tr>
      <td align="center" width="110">
        <img src="static/Images/cnmb.webp" alt="M.C. Christopher Nolan Magaña-Barocio" width="76" height="76" style="border-radius: 50%; border: 2px solid #0f766e;">
      </td>
      <td><b>M.C. Christopher Nolan Magaña-Barocio</b></td>
      <td><img alt="Collaborator" src="https://img.shields.io/badge/🤝_Collaborator-0f766e?style=for-the-badge"></td>
      <td><a href="mailto:1339846k@umich.mx"><img alt="Email" src="https://img.shields.io/badge/📧_Email-blue?style=for-the-badge"></a></td>
    </tr>
    <tr>
      <td align="center" width="110">
        <img src="static/Images/eci.webp" alt="M.C. Eli Chagolla-Inzunza" width="76" height="76" style="border-radius: 50%; border: 2px solid #0f766e;">
      </td>
      <td><b>M.C. Eli Chagolla-Inzunza</b></td>
      <td><img alt="Collaborator" src="https://img.shields.io/badge/🤝_Collaborator-0f766e?style=for-the-badge"></td>
      <td><a href="mailto:1137626b@umich.mx"><img alt="Email" src="https://img.shields.io/badge/📧_Email-blue?style=for-the-badge"></a></td>
    </tr>
    <tr>
      <td align="center" width="110">
        <img src="static/Images/jlgf.webp" alt="M.C. Jorge Luis González-Figueroa" width="76" height="76" style="border-radius: 50%; border: 2px solid #0f766e;">
      </td>
      <td><b>M.C. Jorge Luis González-Figueroa</b></td>
      <td><img alt="Collaborator" src="https://img.shields.io/badge/🤝_Collaborator-0f766e?style=for-the-badge"></td>
      <td><a href="mailto:1718717h@umich.mx"><img alt="Email" src="https://img.shields.io/badge/📧_Email-blue?style=for-the-badge"></a></td>
    </tr>
    <tr>
      <td align="center" width="110">
        <img src="static/Images/Maybe.png" alt="M.C. Maybelin C. G. C." width="76" height="76" style="border-radius: 50%; border: 2px solid #0f766e;">
      </td>
      <td><b>M.C. Maybelin C. G. C.</b></td>
      <td><img alt="Collaborator" src="https://img.shields.io/badge/🤝_Collaborator-0f766e?style=for-the-badge"></td>
      <td><img alt="UMSNH" src="https://img.shields.io/badge/🎓_UMSNH-1A3A6B?style=for-the-badge"></td>
    </tr>
  </tbody>
</table>

---

## :handshake: Institutional Partners & Acknowledgments

<table align="center" width="100%" cellspacing="0" cellpadding="8">
  <thead>
    <tr>
      <th align="center" width="25%">Institution</th>
      <th align="left" width="25%">Type</th>
      <th align="left" width="50%">Key Support &amp; Collaboration</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="static/Images/UMSNH.jpg" alt="UMSNH Logo" height="56"><br/>
        <a href="https://www.umich.mx">www.umich.mx</a>
      </td>
      <td>University (Michoacán, Mexico)</td>
      <td>Academic foundation, research infrastructure, and scientific training.</td>
    </tr>
    <tr>
      <td align="center">
        <img src="static/Images/civil.jpg" alt="Faculty of Civil Engineering Logo" height="56"><br/>
        <a href="https://www.umich.mx">FIC — UMSNH</a>
      </td>
      <td>Civil Engineering Faculty (Morelia, Mexico)</td>
      <td>Concrete core fabrication, phenolphthalein testing, and laboratory validation.</td>
    </tr>
    <tr>
      <td align="center">
        <img src="static/Images/logo_siiia_w.png" alt="SIIIA MATH Logo" height="56"><br/>
        <a href="https://www.siiia.com.mx">www.siiia.com.mx</a>
      </td>
      <td>Industry R&amp;D (Morelia, Mexico)</td>
      <td>Mathematical modeling, computer vision engineering, and applied AI deployment.</td>
    </tr>
    <tr>
      <td align="center">
        <img src="static/Images/secihti.webp" alt="SECIHTI Logo" height="46"><br/>
        <a href="https://secihti.mx/">secihti.mx</a>
      </td>
      <td>Federal Science &amp; Technology (Mexico)</td>
      <td>Support for national scientific research and innovation programs.</td>
    </tr>
  </tbody>
</table>

---

## :books: Scientific References

1. **Guzmán-Torres, J. A.**, Arguello-Hernández, S. C., Domínguez-Mota, F. J., Tinoco-Guerrero, G., & Alonso-Guzmán, E. M. (2026). *"ConcreteCARB: A comprehensive image dataset of concrete carbonation for computer vision tasks."* **Data in Brief**, Vol. 65, 112493.
   - **[ScienceDirect](https://www.sciencedirect.com/science/article/pii/S2352340926000466)** | **[DOI: 10.1016/j.dib.2026.112493](https://doi.org/10.1016/j.dib.2026.112493)**

2. **Guzmán-Torres, J. A.**, Domínguez-Mota, F. J., Tinoco-Guerrero, G., Tinoco-Ruíz, J. G., & Alonso-Guzmán, E. M. (2024). *"Extreme fine-tuning and explainable AI model for non-destructive prediction of concrete compressive strength, the case of ConcreteXAI dataset."* **Advances in Engineering Software**, Vol. 192, 103630.
   - **[ScienceDirect](https://www.sciencedirect.com/science/article/abs/pii/S0965997824000371)** | **[DOI: 10.1016/j.advengsoft.2024.103630](https://doi.org/10.1016/j.advengsoft.2024.103630)**

3. **Guzmán-Torres, J. A.**, Domínguez-Mota, F. J., Alonso-Guzmán, E. M., Tinoco-Guerrero, G., & Martínez-Molina, W. (2024). *"ConcreteXAI: A multivariate dataset for concrete strength prediction via deep-learning-based methods."* **Data in Brief**, 110218.
   - **[ScienceDirect](https://www.sciencedirect.com/science/article/pii/S2352340924001896)** | **[DOI: 10.1016/j.dib.2024.110218](https://doi.org/10.1016/j.dib.2024.110218)**

---

## :memo: Citation & License

```bibtex
@article{guzman2026concretecarb,
  title={ConcreteCARB: A comprehensive image dataset of concrete carbonation for computer vision tasks},
  author={Guzm{\'a}n-Torres, Jos{\'e} Alberto and
          Arguello-Hern{\'a}ndez, Sandra del Carmen and
          Dom{\'i}nguez-Mota, Francisco Javier and
          Tinoco-Guerrero, Gerardo and
          Alonso-Guzm{\'a}n, Elia Mercedes},
  journal={Data in Brief},
  volume={65},
  pages={112493},
  year={2026},
  publisher={Elsevier},
  doi={10.1016/j.dib.2026.112493}
}
```

Distributed under the **MIT License**. See [LICENSE](LICENSE) for more information. © 2027 CarboScan AI — Faculty of Civil Engineering, UMSNH.

---

## :speech_balloon: FAQ

<details>
  <summary><b>Which image and video formats are supported?</b></summary>
  <br/>
  Images in <b>JPG/JPEG</b>, <b>PNG</b>, or <b>WEBP</b> and videos in <b>MP4</b>, <b>AVI</b>, or <b>MOV</b> up to <b>100 MB</b>. Images can also be pasted directly from the clipboard with <code>Ctrl+V</code>.
</details>

<details>
  <summary><b>How long are uploaded files kept on the server?</b></summary>
  <br/>
  Uploaded and processed images are automatically purged after <b>48 hours</b> and videos after <b>24 hours</b> by the background <code>CleanupService</code>.
</details>

<details>
  <summary><b>How do I preserve visit statistics across Coolify redeploys?</b></summary>
  <br/>
  Mount a Coolify Persistent Storage volume at <code>/app/data</code> (configured via <code>DATA_DIR=/app/data</code> in the <code>Dockerfile</code>).
</details>
