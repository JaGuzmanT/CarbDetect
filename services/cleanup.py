import os
import time
import shutil
import logging
from datetime import datetime
from config import Config

class CleanupService:
    """
    Servicio automatizado para la limpieza de archivos temporales.
    Se encarga de identificar archivos obsoletos basándose en timestamps,
    aplicar políticas de retención, respaldar (si está configurado) y eliminarlos de forma segura.
    """
    def __init__(self, app_config=None):
        self.config = app_config if app_config else Config
        self.logger = self._setup_logger()

    def _setup_logger(self):
        """Configura el logger detallado para el proceso de limpieza."""
        logger = logging.getLogger('CleanupService')
        if not logger.handlers:
            logger.setLevel(logging.INFO)
            log_dir = os.path.dirname(self.config.CLEANUP_LOG_FILE)
            if log_dir:
                os.makedirs(log_dir, exist_ok=True)
            handler = logging.FileHandler(self.config.CLEANUP_LOG_FILE)
            formatter = logging.Formatter('%(asctime)s - %(levelname)s - %(message)s')
            handler.setFormatter(formatter)
            logger.addHandler(handler)
        return logger

    def is_video(self, filename):
        """Determina si un archivo es un video basado en la extensión."""
        ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
        return ext in self.config.ALLOWED_VIDEO_EXTENSIONS

    def get_retention_time(self, filename):
        """Devuelve el tiempo de retención en segundos según el tipo de archivo."""
        if self.is_video(filename):
            return self.config.RETENTION_POLICY_HOURS_VIDEO * 3600
        return self.config.RETENTION_POLICY_HOURS_IMAGE * 3600

    def backup_file(self, filepath, filename):
        """Realiza un respaldo del archivo antes de su eliminación."""
        try:
            if not os.path.exists(self.config.BACKUP_FOLDER):
                os.makedirs(self.config.BACKUP_FOLDER, exist_ok=True)
            
            backup_path = os.path.join(self.config.BACKUP_FOLDER, filename)
            
            # Evitar sobreescrituras en caso de colisión de nombres
            if os.path.exists(backup_path):
                base, ext = os.path.splitext(filename)
                timestamp_str = datetime.now().strftime("%Y%m%d%H%M%S")
                backup_path = os.path.join(self.config.BACKUP_FOLDER, f"{base}_{timestamp_str}{ext}")
                
            shutil.copy2(filepath, backup_path)
            self.logger.info(f"Respaldado correctamente: {filepath} -> {backup_path}")
            return True
        except Exception as e:
            self.logger.error(f"Error al respaldar el archivo {filepath}: {str(e)}")
            return False

    def run_cleanup(self):
        """
        Ejecuta el proceso de limpieza evaluando las carpetas de subidas y resultados.
        Retorna las métricas de la operación (espacio liberado, errores, etc).
        """
        self.logger.info("=== Iniciando proceso de limpieza automatizada ===")
        metrics = {
            'archivos_eliminados': 0,
            'archivos_respaldados': 0,
            'espacio_liberado_mb': 0.0,
            'errores': 0
        }
        
        carpetas_a_limpiar = [self.config.UPLOAD_FOLDER, self.config.RESULT_FOLDER]
        
        for carpeta in carpetas_a_limpiar:
            if not os.path.exists(carpeta):
                continue
                
            for filename in os.listdir(carpeta):
                filepath = os.path.join(carpeta, filename)
                
                # Excluir subdirectorios
                if not os.path.isfile(filepath):
                    continue
                    
                try:
                    file_mtime = os.path.getmtime(filepath)
                    current_time = time.time()
                    retention_time = self.get_retention_time(filename)
                    
                    # Si el tiempo transcurrido supera el tiempo de retención
                    if (current_time - file_mtime) > retention_time:
                        file_size_mb = os.path.getsize(filepath) / (1024 * 1024)
                        
                        if self.config.ENABLE_BACKUP:
                            if self.backup_file(filepath, filename):
                                metrics['archivos_respaldados'] += 1
                            else:
                                # Fallo en backup: para prevenir pérdida de datos se salta la eliminación
                                metrics['errores'] += 1
                                continue 
                                
                        os.remove(filepath)
                        self.logger.info(f"Archivo eliminado: {filepath} (Espacio liberado: {file_size_mb:.2f} MB)")
                        
                        metrics['archivos_eliminados'] += 1
                        metrics['espacio_liberado_mb'] += file_size_mb
                        
                except Exception as e:
                    self.logger.error(f"Error procesando la limpieza para el archivo {filepath}: {str(e)}")
                    metrics['errores'] += 1
                    
        self.logger.info(f"=== Limpieza completada ===")
        self.logger.info(f"Métricas: {metrics}")
        
        return metrics
