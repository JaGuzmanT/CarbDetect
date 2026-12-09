<div align="center">
  <h1>🏢 CarboScan AI: Non-Destructive Carbonation Detection 🧪</h1>
  <p><em>An Advanced Deep Learning Web Application for Structural Health Monitoring in Civil Engineering</em></p>
</div>

<div align="center">
  <img src="https://img.shields.io/badge/Python-3.11+-blue.svg?logo=python&logoColor=white" alt="Python 3.11+">
  <img src="https://img.shields.io/badge/Flask-3.1.3-black.svg?logo=flask&logoColor=white" alt="Flask 3.1.3">
  <img src="https://img.shields.io/badge/Ultralytics-YOLOv8-yellow.svg" alt="YOLOv8">
  <img src="https://img.shields.io/badge/PyTorch-2.11.0-EE4C2C.svg?logo=pytorch&logoColor=white" alt="PyTorch 2.11.0">
  <img src="https://img.shields.io/badge/OpenCV-4.13.0-green.svg?logo=opencv&logoColor=white" alt="OpenCV">
  <img src="https://img.shields.io/badge/License-MIT-success.svg" alt="License MIT">
</div>

---

## 📋 Table of Contents
- [Overview](#-overview)
- [Key Features](#-key-features)
- [Technical Architecture](#-technical-architecture)
- [Installation & Setup](#-installation--setup)
- [Folder Structure](#-folder-structure)
- [Scientific Methodology](#-scientific-methodology)
- [Research Team](#-research-team)
- [Citation](#-citation)
- [Contributing](#-contributing)
- [License](#-license)

---

## 📌 Overview

**CarboScan AI** is a comprehensive, AI-powered web platform designed to automate the detection of carbonation in concrete structures. Carbonation lowers the pH of concrete, destroying the passive layer protecting the rebar, which eventually leads to severe corrosion and structural failure. 

Traditional inspections rely on spraying phenolphthalein on concrete cores and manually measuring the colorless (carbonated) and magenta (healthy) zones—a subjective and time-consuming process. CarboScan AI leverages state-of-the-art computer vision models (**YOLOv8**) to perform this inspection automatically on both **high-resolution images and videos**, providing real-time, objective, and non-destructive evaluations.

This application is the official technological deployment accompanying the research paper:
📄 *"ConcreteCARB: A Comprehensive Image Dataset of Concrete Carbonation for Computer Vision Tasks"* (Data in Brief, 2026).

---

## ✨ Key Features

- **📸 Multi-Media Support**: Seamlessly processes both static images (`.jpg`, `.png`, `.webp`) and video streams (`.mp4`, `.avi`, `.mov`) up to 100MB.
- **🧠 Real-Time Inference**: Powered by a fine-tuned YOLOv8 model, delivering precise bounding boxes and confidence scores frame-by-frame.
- **⚡ Asynchronous Processing**: Utilizes background threading and AJAX polling to process heavy video files without blocking the user interface.
- **🧹 Automated Maintenance**: Built-in background service (`CleanupService`) that securely manages temporary files, enforces retention policies, and creates backups to optimize server storage.
- **🎨 Modern UI/UX**: Fully responsive, accessible (WCAG 2.1), glassmorphism-inspired design with Dark/Light mode toggles and lazy loading optimization.
- **📊 Dynamic Analytics**: Features a mocked real-time statistics dashboard tracking user engagement and processing metrics.

---

## 🏗️ Technical Architecture

The project follows a modular **Service-Oriented Architecture (SOA)** built on top of Flask:

1. **Routing Layer (`app.py`)**: Handles HTTP requests, file uploads (with secure UUID generation), and dispatches asynchronous tasks.
2. **Service Layer (`services/`)**:
   - `detector.py`: Encapsulates PyTorch/Ultralytics logic and OpenCV frame manipulation.
   - `cleanup.py`: Manages the automated lifecycle of temporary files using timestamps.
   - `stats.py`: Provides cached, simulated analytics for the frontend dashboard.
3. **Presentation Layer (`templates/`)**: Jinja2 templates enriched with vanilla JavaScript (Fetch API) and CSS Grid/Flexbox.

### 🛠️ Core Tech Stack
- **Backend**: Python 3.11, Flask 3.1.3, Werkzeug 3.1.8
- **AI & Vision**: Ultralytics 8.4.36 (YOLOv8), PyTorch 2.11.0, Torchvision 0.26.0, OpenCV 4.13.0
- **Data Processing**: NumPy 2.4.4, Polars 1.39.3, SciPy 1.17.1, Pillow 12.2.0

---

## 📥 Installation & Setup

### Prerequisites
- **Python:** 3.11+
- **OS:** Windows / Linux / macOS
- **Hardware:** CPU is supported, but a CUDA-enabled GPU is highly recommended for faster video inference.

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/CarboScan-AI.git
cd CarboScan-AI
```

### 2. Create and Activate a Virtual Environment
```bash
python -m venv venv
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Run the Application
```bash
python app.py
```
The server will start at `http://127.0.0.1:1616/`.

> **Note**: The application automatically runs a background thread on startup to pre-process demo files located in `static/Images/Sample/`.

---

## 📂 Folder Structure

```text
CarboScan-AI/
├── app.py                  # Main Flask application and route definitions
├── config.py               # Centralized configuration (limits, paths, retention policies)
├── requirements.txt        # Python dependencies
├── model/                  # Directory containing the trained weights
│   └── best_l3.pt          # Fine-tuned YOLOv8 model weights
├── services/               # Core business logic
│   ├── cleanup.py          # Automated file retention and backup service
│   ├── detector.py         # YOLO inference and OpenCV video processing
│   └── stats.py            # Simulated analytics service with TTL caching
├── static/                 # Static assets (CSS, JS, Images, Uploads)
│   ├── Images/             # Brand logos and sample data
│   ├── results/            # Output folder for processed images/videos
│   └── uploads/            # Temporary folder for user uploads
├── templates/              # Jinja2 HTML templates (base, index, about, demos)
├── tests/                  # Unit and integration test suites
│   └── test_cleanup.py     # Tests for the automated cleanup service
└── docs/                   # Technical documentation and optimization reports
```

---

## 🔬 Scientific Methodology

The AI model powering CarboScan AI was developed through a rigorous scientific process:

1. **Collection**: Concrete cores were extracted, treated with phenolphthalein, and photographed under controlled lighting conditions.
2. **Annotation**: Civil engineering experts performed manual polygonal labeling of carbonated (colorless) and non-carbonated (magenta) zones.
3. **Training**: The YOLOv8 architecture was fine-tuned using Transfer Learning, optimizing hyperparameters and loss functions.
4. **Validation**: Blind tests on unseen data achieved a **mAP@0.5 greater than 92%**, proving its reliability for real-world Structural Health Monitoring (SHM).

---

## 🧑‍🔬 Research Team

This project is the result of a multidisciplinary collaboration bridging Civil Engineering, Physics, and Mathematical Sciences at the **Universidad Michoacana de San Nicolás de Hidalgo (UMSNH)**.

### 👥 Principal Investigators

| Photo | Researcher | Affiliation | ORCID |
| :---: | :--- | :--- | :---: |
| <img src="static/Images/JAGT1.jpg" width="80" style="border-radius: 50%;"> | **Dr. J. Alberto Guzmán Torres** <br> *Lead Researcher* | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0000--0002--3900--3023-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-3900-3023) |
| <img src="static/Images/dmota.webp" width="80" style="border-radius: 50%;"> | **Dr. Francisco J. Domínguez-Mota** | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0000--0001--9252--0312-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0001-9252-0312) |
| <img src="static/Images/gtinoco.webp" width="80" style="border-radius: 50%;"> | **Dr. Gerardo Tinoco Guerrero** | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0000--0003--3481--8051-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0003-3481-8051) |
| <img src="static/Images/Harias.webp" width="80" style="border-radius: 50%;"> | **Dr. Heriberto Arias Rojas** | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0000--0002--3869--7957-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-3869-7957) |
| <img src="static/Images/EMAG.png" width="80" style="border-radius: 50%;"> | **Dr. Elia M. Alonso Guzmán** | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0000--0002--0391--7443-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-0391-7443) |

### 🎓 Graduate Students

| Photo | Researcher | Affiliation | ORCID |
| :---: | :--- | :--- | :---: |
| <img src="static/Images/Maybe.png" width="80" style="border-radius: 50%;"> | **Maybeline C. Garcia Chiquito** <br> *Ph.D. Student* | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0009--0000--6101--4475-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0009-0000-6101-4475) |
| <img src="static/Images/gpj.webp" width="80" style="border-radius: 50%;"> | **Gabriela Pedraza-Jimenez** <br> *Ph.D. Student* | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0000--0002--2303--3563-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-2303-3563) |
| <img src="static/Images/eci.webp" width="80" style="border-radius: 50%;"> | **Eli Chagolla-Inzunza** <br> *Ph.D. Student* | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0000--0002--8610--8271-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-8610-8271) |
| <img src="static/Images/jlgf.webp" width="80" style="border-radius: 50%;"> | **Jorge L. González Figueroa** <br> *M.Sc. Student* | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0009--0009--6611--6601-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0009-0009-6611-6601) |
| <img src="static/Images/cnmb.webp" width="80" style="border-radius: 50%;"> | **C. Nolan Magaña Barocio** <br> *M.Sc. Student* | Universidad Michoacana de San Nicolás de Hidalgo | [![ORCID](https://img.shields.io/badge/ORCID-0009--0003--8898--1111-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0009-0003-8898-1111) |

---

## 📖 Citation

If you use this application or its underlying dataset in your research, please cite our publication:

```bibtex
@article{ConcreteCARB2026,
  title={ConcreteCARB: A Comprehensive Image Dataset of Concrete Carbonation for Computer Vision Tasks},
  author={Guzm{\'a}n Torres, J. Alberto and others},
  journal={Data in Brief},
  year={2026},
  publisher={ScienceDirect},
  doi={10.1016/j.dib.2026.112493}
}
```

---

## 🤝 Contributing

We welcome contributions from both the software engineering and civil engineering communities!
1. Fork the repository.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Ensure all tests pass (`python -m unittest discover tests/`).
5. Push to the branch (`git push origin feature/AmazingFeature`).
6. Open a Pull Request.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
<div align="center">
  <p>Designed and developed at the Faculty of Civil Engineering, UMSNH.</p>
</div>