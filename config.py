import os


def _resolve_default_model_path():
    """Prefiere el modelo OpenVINO FP16 (más rápido y -49% RAM en CPU) si está disponible."""
    ov_dir = os.path.join("model", "best_l3_openvino_model")
    if os.path.exists(os.path.join(ov_dir, "best_l3.xml")):
        try:
            import openvino  # noqa: F401
            return ov_dir
        except ImportError:
            pass
    return os.path.join("model", "best_l3.pt")


class Config:
    """Configuración centralizada de la aplicación."""

    APP_VERSION = "1.0.3"

    # Carpetas de trabajo
    UPLOAD_FOLDER = os.path.join("static", "uploads")
    RESULT_FOLDER = os.path.join("static", "results")
    MODEL_PATH = os.environ.get("MODEL_PATH") or _resolve_default_model_path()

    # Parámetros de inferencia y concurrencia (ajustables vía variables de entorno en Coolify)
    CONF_THRESHOLD = float(os.environ.get("CONF_THRESHOLD", "0.25"))
    IOU_THRESHOLD = float(os.environ.get("IOU_THRESHOLD", "0.70"))
    MAX_INFERENCE_WORKERS = int(os.environ.get("MAX_INFERENCE_WORKERS", "2"))
    OPENVINO_THREADS = int(os.environ.get("OPENVINO_THREADS", "2"))
    VIDEO_FRAME_STRIDE = max(1, int(os.environ.get("VIDEO_FRAME_STRIDE", "1")))
    DATA_DIR = os.environ.get("DATA_DIR", "data")

    # Restricciones de archivos
    ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}
    ALLOWED_VIDEO_EXTENSIONS = {'mp4', 'avi', 'mov'}
    ALLOWED_EXTENSIONS = ALLOWED_IMAGE_EXTENSIONS.union(ALLOWED_VIDEO_EXTENSIONS)

    MAX_FILE_SIZE_MB = int(os.environ.get("MAX_FILE_SIZE_MB", "100"))
    MAX_CONTENT_LENGTH = MAX_FILE_SIZE_MB * 1024 * 1024
    SEND_FILE_MAX_AGE_DEFAULT = 86400  # Cachear estáticos 24h en producción (VPS/Coolify)

    # Configuración del Sistema de Limpieza (Cleanup System)
    CLEANUP_INTERVAL_HOURS = 24
    RETENTION_POLICY_HOURS_IMAGE = 48
    RETENTION_POLICY_HOURS_VIDEO = 24
    ENABLE_BACKUP = os.environ.get("ENABLE_BACKUP", "true").lower() == "true"
    BACKUP_FOLDER = os.path.join(DATA_DIR, "backups")  # Fuera de static/ para no exponer respaldos vía web
    CLEANUP_LOG_FILE = os.path.join(DATA_DIR, "cleanup_service.log")
