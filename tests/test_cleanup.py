import os
import time
import shutil
import unittest
from unittest.mock import patch, MagicMock
from services.cleanup import CleanupService

class DummyConfig:
    ALLOWED_VIDEO_EXTENSIONS = {'mp4', 'avi', 'mov'}
    RETENTION_POLICY_HOURS_IMAGE = 48
    RETENTION_POLICY_HOURS_VIDEO = 24
    ENABLE_BACKUP = True
    UPLOAD_FOLDER = "test_uploads"
    RESULT_FOLDER = "test_results"
    BACKUP_FOLDER = "test_backups"
    CLEANUP_LOG_FILE = "test_cleanup.log"

class TestCleanupService(unittest.TestCase):
    def setUp(self):
        self.config = DummyConfig()
        self.service = CleanupService(app_config=self.config)
        
        # Crear directorios de prueba
        for folder in [self.config.UPLOAD_FOLDER, self.config.RESULT_FOLDER, self.config.BACKUP_FOLDER]:
            os.makedirs(folder, exist_ok=True)
            
    def tearDown(self):
        # Cerrar handlers del logger para liberar el archivo
        for handler in self.service.logger.handlers[:]:
            handler.close()
            self.service.logger.removeHandler(handler)
            
        # Limpiar directorios de prueba
        for folder in [self.config.UPLOAD_FOLDER, self.config.RESULT_FOLDER, self.config.BACKUP_FOLDER]:
            if os.path.exists(folder):
                shutil.rmtree(folder)
        if os.path.exists(self.config.CLEANUP_LOG_FILE):
            os.remove(self.config.CLEANUP_LOG_FILE)

    def test_is_video(self):
        self.assertTrue(self.service.is_video("test.mp4"))
        self.assertFalse(self.service.is_video("test.jpg"))

    def test_get_retention_time(self):
        # 24 horas en segundos para video
        self.assertEqual(self.service.get_retention_time("video.mp4"), 24 * 3600)
        # 48 horas en segundos para imagen
        self.assertEqual(self.service.get_retention_time("imagen.png"), 48 * 3600)

    @patch('time.time')
    @patch('os.path.getmtime')
    def test_run_cleanup_deletes_obsolete_files(self, mock_getmtime, mock_time):
        # Crear archivo obsoleto de imagen
        test_file = os.path.join(self.config.UPLOAD_FOLDER, "old_image.jpg")
        with open(test_file, 'w') as f:
            f.write("dummy content")
            
        # Simular tiempo: El archivo tiene 50 horas de antigüedad (límite es 48)
        current_time = 1000000
        mock_time.return_value = current_time
        mock_getmtime.return_value = current_time - (50 * 3600)

        metrics = self.service.run_cleanup()

        # Verificaciones
        self.assertEqual(metrics['archivos_eliminados'], 1)
        self.assertEqual(metrics['archivos_respaldados'], 1)
        self.assertFalse(os.path.exists(test_file))
        
        backup_file = os.path.join(self.config.BACKUP_FOLDER, "old_image.jpg")
        self.assertTrue(os.path.exists(backup_file))

    @patch('time.time')
    @patch('os.path.getmtime')
    def test_run_cleanup_keeps_recent_files(self, mock_getmtime, mock_time):
        # Crear archivo reciente
        test_file = os.path.join(self.config.UPLOAD_FOLDER, "recent_video.mp4")
        with open(test_file, 'w') as f:
            f.write("dummy content")
            
        # Simular tiempo: El archivo tiene 10 horas de antigüedad (límite es 24)
        current_time = 1000000
        mock_time.return_value = current_time
        mock_getmtime.return_value = current_time - (10 * 3600)

        metrics = self.service.run_cleanup()

        # Verificaciones
        self.assertEqual(metrics['archivos_eliminados'], 0)
        self.assertEqual(metrics['archivos_respaldados'], 0)
        self.assertTrue(os.path.exists(test_file))
        
    def test_backup_file_collision(self):
        test_file = os.path.join(self.config.UPLOAD_FOLDER, "collide.jpg")
        with open(test_file, 'w') as f:
            f.write("dummy content")
            
        # Crear archivo con el mismo nombre en la carpeta de backup
        collide_backup = os.path.join(self.config.BACKUP_FOLDER, "collide.jpg")
        with open(collide_backup, 'w') as f:
            f.write("old backup")

        result = self.service.backup_file(test_file, "collide.jpg")
        
        self.assertTrue(result)
        # Debería haber más de un archivo en la carpeta de backup (collide.jpg y el timestamped)
        backup_files = os.listdir(self.config.BACKUP_FOLDER)
        self.assertTrue(len(backup_files) >= 2)

if __name__ == '__main__':
    unittest.main()
