##### App para detección de carbonatación en imágenes y videos usando YOLO #####
################################################################################

import os
import uuid
import time
import threading
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename
from werkzeug.exceptions import RequestEntityTooLarge
from werkzeug.middleware.proxy_fix import ProxyFix

from config import Config
from services.detector import YOLODetector
from services.stats import StatsService
from services.cleanup import CleanupService

# Creamos una instancia de Flask (compatible con proxy inverso Traefik / Coolify)
app = Flask(__name__)
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1)

# Cargar configuración desde el objeto Config
app.config.from_object(Config)

@app.context_processor
def inject_app_meta():
    """Expone metadatos globales de versión a todas las plantillas."""
    return {"app_version": app.config["APP_VERSION"]}

@app.after_request
def add_security_headers(response):
    """Agrega cabeceras HTTP básicas de seguridad para producción."""
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    return response

# Pool de hilos con límite de concurrencia para evitar DoS por procesamiento de video
executor = ThreadPoolExecutor(max_workers=app.config['MAX_INFERENCE_WORKERS'])

# Inicializamos el servicio del detector (OpenVINO FP16 por defecto si está disponible)
detector = YOLODetector(
    app.config['MODEL_PATH'],
    conf_threshold=app.config['CONF_THRESHOLD'],
    iou_threshold=app.config['IOU_THRESHOLD'],
    video_frame_stride=app.config['VIDEO_FRAME_STRIDE'],
    num_threads=app.config['OPENVINO_THREADS'],
)

# Funciones auxiliares de validación de archivos
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

def is_video(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_VIDEO_EXTENSIONS']

# Configuración y ejecución de pre-procesamiento de ejemplos en background
def preprocess_samples_background():
    """Procesa los archivos de la carpeta Sample y guarda los resultados en Sample_Processed."""
    if not detector.is_loaded():
        return

    sample_dir = os.path.join('static', 'Images', 'Sample')
    proc_dir = os.path.join('static', 'Images', 'Sample_Processed')
    os.makedirs(proc_dir, exist_ok=True)

    if os.path.exists(sample_dir):
        for f in os.listdir(sample_dir):
            if allowed_file(f):
                orig_path = os.path.join(sample_dir, f)
                es_video_file = is_video(f)
                
                # Para video forzamos .mp4
                if es_video_file:
                    base_name = os.path.splitext(f)[0]
                    # Limpiamos el base_name de posibles extensiones ocultas como .TS
                    base_name = base_name.replace('.TS', '').replace('.ts', '')
                    proc_name = f"{base_name}_proc.mp4"
                else:
                    proc_name = f
                    
                proc_path = os.path.join(proc_dir, proc_name)
                
                # Si el archivo procesado no existe, generarlo
                if not os.path.exists(proc_path):
                    try:
                        print(f"Pre-procesando muestra de fondo: {f}...")
                        if es_video_file:
                            detector.procesar_video(orig_path, proc_path)
                        else:
                            detector.procesar_imagen(orig_path, proc_path)
                    except Exception as e:
                        print(f"Error pre-procesando {f}: {e}")

# Iniciar hilo de pre-procesamiento
threading.Thread(target=preprocess_samples_background, daemon=True).start()

# Configuración y ejecución de limpieza en background
def scheduled_cleanup():
    """Ejecuta el servicio de limpieza periódicamente en un hilo en segundo plano."""
    while True:
        try:
            # Inicializar dentro del try para capturar cualquier error de configuración
            cleanup_service = CleanupService(Config)
            # Esperar el intervalo configurado (en segundos)
            time.sleep(app.config['CLEANUP_INTERVAL_HOURS'] * 3600)
            cleanup_service.run_cleanup()
        except Exception as e:
            print(f"Error en el hilo de limpieza programada: {e}")
            time.sleep(300) # Esperar 5 min antes de reintentar si hay un error fatal

# Iniciar hilo de limpieza
threading.Thread(target=scheduled_cleanup, daemon=True).start()

# Diccionario en memoria para almacenar el progreso de las tareas
tasks = {}
TASK_TTL_SECONDS = 7200  # Purgar tareas completadas después de 2 horas

def prune_old_tasks():
    """Elimina tareas antiguas del diccionario en memoria para evitar crecimiento indefinido."""
    now = time.time()
    expired = [
        tid for tid, info in tasks.items()
        if info.get('status') in ('completed', 'error')
        and (now - info.get('updated_at', now)) > TASK_TTL_SECONDS
    ]
    for tid in expired:
        tasks.pop(tid, None)

def update_progress(task_id, progress):
    """Callback para actualizar el progreso desde el detector."""
    if task_id in tasks:
        tasks[task_id]['progress'] = progress
        tasks[task_id]['updated_at'] = time.time()

def process_file_task(task_id, ruta_archivo, ruta_resultado, es_video_file, nombre_seguro, nombre_resultado):
    """Tarea asíncrona para procesar imágenes y videos."""
    try:
        if es_video_file:
            num_detecciones, detecciones = detector.procesar_video(
                ruta_archivo, ruta_resultado, task_id, update_progress
            )
        else:
            num_detecciones, detecciones = detector.procesar_imagen(ruta_archivo, ruta_resultado)
            update_progress(task_id, 100)
        
        tasks[task_id]['status'] = 'completed'
        tasks[task_id]['updated_at'] = time.time()
        tasks[task_id]['num_detecciones'] = num_detecciones
        tasks[task_id]['detecciones'] = detecciones
        tasks[task_id]['nombre_archivo'] = nombre_seguro
        tasks[task_id]['nombre_resultado'] = nombre_resultado
        tasks[task_id]['es_video'] = es_video_file
        
        if num_detecciones == 0:
            tasks[task_id]['mensaje'] = "No se detectó carbonatación ni otras clases."
        else:
            tasks[task_id]['mensaje'] = None
            
    except Exception as e:
        print(f"Error procesando tarea {task_id}: {e}")
        tasks[task_id]['status'] = 'error'
        tasks[task_id]['error'] = "No se pudo procesar el archivo proporcionado. Verifica el formato e intenta nuevamente."
        tasks[task_id]['updated_at'] = time.time()

# Manejador de error para archivos demasiado grandes
@app.errorhandler(RequestEntityTooLarge)
def handle_file_size_error(e):
    error_msg = f"El archivo es demasiado grande. El límite es {app.config['MAX_FILE_SIZE_MB']}MB."
    # Si la petición espera JSON (AJAX)
    if request.headers.get('Accept') and 'application/json' in request.headers.get('Accept'):
        return jsonify({"error": error_msg}), 413
    return render_template("index.html", error=error_msg), 413

@app.route("/", methods=["GET"])
def home():
    # Solo renderizamos la vista, el POST se maneja vía AJAX en /upload
    return render_template("index.html", max_size=app.config['MAX_FILE_SIZE_MB'])

@app.route("/about", methods=["GET"])
def about():
    """Ruta para la página de información del proyecto académico."""
    return render_template("about.html")

@app.route("/legal", methods=["GET"])
def legal():
    """Ruta para Aviso de Privacidad, Política de Cookies y Términos de Uso."""
    return render_template("legal.html")

@app.route("/demos", methods=["GET"])
def demos():
    """Ruta para la galería de ejemplos (Demos)."""
    sample_dir = os.path.join('static', 'Images', 'Sample')
    proc_dir = os.path.join('static', 'Images', 'Sample_Processed')
    archivos = []
    
    if os.path.exists(sample_dir):
        for f in os.listdir(sample_dir):
            if allowed_file(f):
                es_video_file = is_video(f)
                
                if es_video_file:
                    base_name = os.path.splitext(f)[0]
                    # Limpiamos el base_name de posibles extensiones ocultas como .TS
                    base_name = base_name.replace('.TS', '').replace('.ts', '')
                    proc_name = f"{base_name}_proc.mp4"
                else:
                    proc_name = f
                    
                proc_path = os.path.join(proc_dir, proc_name)
                tiene_procesado = os.path.exists(proc_path)
                
                archivos.append({
                    'nombre': f,
                    'es_video': es_video_file,
                    'ruta_orig': f"Images/Sample/{f}",
                    'ruta_proc': f"Images/Sample_Processed/{proc_name}" if tiene_procesado else None
                })
    return render_template("demos.html", archivos=archivos)

@app.route("/upload", methods=["POST"])
def upload():
    if not detector.is_loaded():
        return jsonify({"error": "El modelo de detección no está disponible."}), 500

    if "imagen" not in request.files:
        return jsonify({"error": "No se envió ningún archivo."}), 400

    archivo = request.files["imagen"]

    if archivo.filename == "":
        return jsonify({"error": "No se seleccionó ningún archivo."}), 400

    if not allowed_file(archivo.filename):
        extensiones = ', '.join(app.config['ALLOWED_EXTENSIONS'])
        return jsonify({"error": f"Extensión no permitida. Las permitidas son: {extensiones}"}), 400

    extension = os.path.splitext(archivo.filename)[1].lower()
    nombre_unico = f"{uuid.uuid4().hex}{extension}"
    nombre_seguro = secure_filename(nombre_unico)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    os.makedirs(app.config["RESULT_FOLDER"], exist_ok=True)

    ruta_archivo = os.path.join(app.config["UPLOAD_FOLDER"], nombre_seguro)
    es_video_file = is_video(nombre_seguro)

    # Validación real de contenido antes de aceptar el archivo para inferencia
    if es_video_file:
        archivo.save(ruta_archivo)
        cap_check = cv2.VideoCapture(ruta_archivo)
        valid_video = cap_check.isOpened() and int(cap_check.get(cv2.CAP_PROP_FRAME_COUNT)) > 0
        cap_check.release()
        if not valid_video:
            if os.path.exists(ruta_archivo):
                os.remove(ruta_archivo)
            return jsonify({"error": "El archivo de video está corrupto o no es un formato multimedia válido."}), 400
    else:
        raw_bytes = archivo.read()
        if not raw_bytes:
            return jsonify({"error": "El archivo enviado está vacío."}), 400
        decoded = cv2.imdecode(np.frombuffer(raw_bytes, np.uint8), cv2.IMREAD_COLOR)
        if decoded is None or decoded.size == 0:
            return jsonify({"error": "El archivo no es una imagen válida o está dañado."}), 400
        with open(ruta_archivo, "wb") as f_out:
            f_out.write(raw_bytes)
    
    # Para mejor compatibilidad web en video, forzamos mp4
    if es_video_file:
        nombre_resultado = f"resultado_{uuid.uuid4().hex}.mp4"
    else:
        nombre_resultado = f"resultado_{nombre_seguro}"
        
    ruta_resultado = os.path.join(app.config['RESULT_FOLDER'], nombre_resultado)

    prune_old_tasks()
    task_id = uuid.uuid4().hex
    tasks[task_id] = {
        'status': 'processing',
        'progress': 0,
        'es_video': es_video_file,
        'updated_at': time.time()
    }

    # Encolar la tarea en el pool de hilos para limitar la ejecución concurrente
    executor.submit(
        process_file_task, 
        task_id, ruta_archivo, ruta_resultado, es_video_file, nombre_seguro, nombre_resultado
    )

    return jsonify({"task_id": task_id, "es_video": es_video_file})

@app.route("/status/<task_id>", methods=["GET"])
def task_status(task_id):
    """Endpoint para consultar el estado de una tarea."""
    task = tasks.get(task_id)
    if not task:
        return jsonify({"error": "Tarea no encontrada"}), 404
    return jsonify(task)

@app.route("/health", methods=["GET"])
def health():
    """Endpoint ligero de verificación de estado para despliegues en Coolify / Docker."""
    loaded = detector.is_loaded()
    return jsonify({
        "status": "ok" if loaded else "degraded",
        "version": app.config["APP_VERSION"],
        "model_loaded": loaded,
        "backend": detector.backend,
    }), (200 if loaded else 503)

@app.route("/api/stats", methods=["GET"])
def get_statistics():
    """Endpoint para consultar las métricas y estadísticas del proyecto (desde enero 2026)."""
    try:
        data = StatsService.get_stats(increment=True)
        return jsonify(data)
    except Exception as e:
        print(f"Error consultando estadísticas: {e}")
        return jsonify({"error": "No fue posible consultar las estadísticas en este momento."}), 500

if __name__ == "__main__":
    app.run(debug=False, port=1616)
