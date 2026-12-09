import os
import tempfile
import unittest
from services.detector import YOLODetector


class TestYOLODetectorOpenVINO(unittest.TestCase):
    OV_MODEL_DIR = os.path.join("model", "best_l3_openvino_model")
    SAMPLE_IMAGE = os.path.join("static", "Images", "Sample", "PXL_20240502_200413428.jpg")

    @unittest.skipUnless(os.path.exists(OV_MODEL_DIR), "Modelo OpenVINO no exportado")
    def test_openvino_loads_and_detects_carbonation(self):
        detector = YOLODetector(self.OV_MODEL_DIR)
        self.assertTrue(detector.is_loaded())
        self.assertEqual(detector.backend, "openvino")

        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = os.path.join(tmpdir, "out.jpg")
            num_dets, dets = detector.procesar_imagen(self.SAMPLE_IMAGE, out_path)
            self.assertGreaterEqual(num_dets, 1)
            self.assertTrue(os.path.exists(out_path))
            self.assertGreater(os.path.getsize(out_path), 0)
            classes = {d["clase"] for d in dets}
            self.assertIn("Carbonated_concrete", classes)

    def test_missing_model_fails_gracefully(self):
        detector = YOLODetector("model/non_existent_model.xml")
        self.assertFalse(detector.is_loaded())
        self.assertIsNone(detector.backend)


if __name__ == "__main__":
    unittest.main()
