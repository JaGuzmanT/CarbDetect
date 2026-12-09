# Imagen de producción optimizada para Hostinger VPS + Coolify (OpenVINO FP16 en CPU)
FROM python:3.11-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    MODEL_PATH=model/best_l3_openvino_model \
    DATA_DIR=/app/data \
    MAX_INFERENCE_WORKERS=1 \
    OPENVINO_THREADS=2 \
    VIDEO_FRAME_STRIDE=2 \
    PORT=1616

WORKDIR /app

# Dependencias del sistema para OpenCV headless, OpenVINO y recodificación H.264 con ffmpeg
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Instalar dependencias Python de producción (sin PyTorch ni CUDA)
COPY requirements-prod.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements-prod.txt

# Copiar código de la aplicación y modelo OpenVINO FP16
COPY app.py config.py ./
COPY services ./services
COPY templates ./templates
COPY static ./static
COPY data ./data
COPY model/best_l3_openvino_model ./model/best_l3_openvino_model

# Garantizar carpetas de trabajo (respaldos fuera de static/) y ejecutar sin privilegios root
RUN mkdir -p /app/static/uploads /app/static/results /app/data/backups \
    && useradd --create-home --shell /usr/sbin/nologin appuser \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 1616

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
    CMD curl -fsS http://127.0.0.1:1616/health >/dev/null || exit 1

# 1 solo worker + 4 hilos para compartir el diccionario de tareas en memoria y mantener RAM ~450 MB
CMD ["gunicorn", "--workers", "1", "--threads", "4", "--timeout", "300", "--bind", "0.0.0.0:1616", "--access-logfile", "-", "app:app"]
