import os
import json
import unittest
from datetime import datetime
from services.stats import StatsService

class TestStatsService(unittest.TestCase):
    
    def setUp(self):
        # Redirigir el archivo de estadísticas a un archivo de prueba
        self.test_stats_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'test_stats.json')
        self.test_lock_file = self.test_stats_file + ".lock"
        StatsService._STATS_FILE = self.test_stats_file
        StatsService._LOCK_FILE = self.test_lock_file
        StatsService._cache = None
        
        # Limpiar archivo de prueba si existe
        if os.path.exists(self.test_stats_file):
            os.remove(self.test_stats_file)
        if os.path.exists(self.test_lock_file):
            os.remove(self.test_lock_file)

    def tearDown(self):
        if os.path.exists(self.test_stats_file):
            os.remove(self.test_stats_file)
        if os.path.exists(self.test_lock_file):
            os.remove(self.test_lock_file)

    def test_ensure_file_exists(self):
        """Prueba que el archivo se crea con valores por defecto si no existe."""
        StatsService._ensure_file_exists()
        self.assertTrue(os.path.exists(self.test_stats_file))
        
        with open(self.test_stats_file, 'r') as f:
            data = json.load(f)
            
        self.assertEqual(data["total_visits"], 2107)
        self.assertIn("last_access", data)

    def test_register_visit(self):
        """Prueba que el contador de visitas se incrementa correctamente."""
        # Configurar un estado inicial
        initial_data = {"total_visits": 10, "last_access": "2026-01-01T12:00:00"}
        StatsService._write_stats(initial_data)
        
        # Registrar una visita
        new_data = StatsService.register_visit()
        
        self.assertEqual(new_data["total_visits"], 11)
        self.assertNotEqual(new_data["last_access"], "2026-01-01T12:00:00")
        
        # Verificar persistencia
        persisted_data = StatsService._read_stats()
        self.assertEqual(persisted_data["total_visits"], 11)

    def test_get_stats_format(self):
        """Prueba que get_stats devuelve el formato correcto de strings."""
        initial_data = {"total_visits": 3000, "last_access": "2026-04-14T15:30:00"}
        StatsService._write_stats(initial_data)
        
        stats = StatsService.get_stats(increment=False)
        
        self.assertEqual(stats["total_visits"], "3,000")
        self.assertEqual(stats["unique_users"], "1,950") # 65% de 3000
        self.assertIn("14 Apr 2026", stats["last_access"])

    def test_get_stats_increment(self):
        """Prueba que el endpoint puede incrementar visitas y formatear."""
        initial_data = {"total_visits": 5000, "last_access": "2026-01-01T12:00:00"}
        StatsService._write_stats(initial_data)
        
        stats = StatsService.get_stats(increment=True)
        
        # Debe ser 5001 tras el incremento
        self.assertEqual(stats["total_visits"], "5,001")
        
        # Verificar que el last_access se actualizó al día de hoy
        self.assertNotEqual(stats["last_access"], "01 Jan 2026, 12:00 PM")

if __name__ == '__main__':
    unittest.main()
