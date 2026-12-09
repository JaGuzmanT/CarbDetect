import os
import subprocess
import cv2
import numpy as np
import yaml


DEFAULT_CLASS_NAMES = {
    0: "Carbonated_concrete",
    1: "No_carbonated_concrete",
}

# Colores BGR alineados con la identidad visual (ámbar carbonatado / magenta fenolftaleína)
CLASS_COLORS_BGR = {
    0: (6, 119, 217),   # Carbonated_concrete -> ámbar óxido (#D97706)
    1: (85, 25, 158),   # No_carbonated_concrete -> magenta fenolftaleína (#9E1955)
}


class YOLODetector:
    """
    Motor de detección de carbonatación multi-backend:
    - OpenVINO IR (FP16/INT8): recomendado para VPS CPU sin PyTorch (~49% menos RAM, ~1.6x más rápido).
    - ONNX Runtime: alternativo ligero sin PyTorch.
    - PyTorch (.pt via Ultralytics): respaldo automático para entornos con GPU o desarrollo.
    """

    def __init__(self, model_path, conf_threshold=0.25, iou_threshold=0.70, video_frame_stride=1, num_threads=2):
        self.model_path = model_path
        self.conf_threshold = conf_threshold
        self.iou_threshold = iou_threshold
        self.video_frame_stride = max(1, int(video_frame_stride))
        self.num_threads = max(1, int(num_threads))

        self.backend = None
        self.model = None
        self._ov_compiled = None
        self._ov_output = None
        self._ort_session = None
        self._ort_input_name = None
        self.imgsz = (640, 640)
        self.names = dict(DEFAULT_CLASS_NAMES)

        self.load_model()

    def _load_metadata(self, directory):
        meta_path = os.path.join(directory, "metadata.yaml")
        if not os.path.exists(meta_path):
            return
        try:
            with open(meta_path, "r", encoding="utf-8") as f:
                meta = yaml.safe_load(f) or {}
            if isinstance(meta.get("names"), dict):
                self.names = {int(k): str(v) for k, v in meta["names"].items()}
            imgsz = meta.get("imgsz")
            if isinstance(imgsz, (list, tuple)) and len(imgsz) == 2:
                self.imgsz = (int(imgsz[0]), int(imgsz[1]))
        except Exception as e:
            print(f"Advertencia leyendo metadata.yaml: {e}")

    def load_model(self):
        """Carga el modelo automáticamente según su formato (OpenVINO, ONNX o PyTorch)."""
        if not self.model_path or not os.path.exists(self.model_path):
            print(f"Advertencia: No se encontró el modelo en la ruta: {self.model_path}")
            return

        # 1. OpenVINO (carpeta *_openvino_model o archivo .xml)
        if os.path.isdir(self.model_path) or self.model_path.lower().endswith(".xml"):
            xml_path = self.model_path
            if os.path.isdir(self.model_path):
                self._load_metadata(self.model_path)
                xml_candidates = [f for f in os.listdir(self.model_path) if f.lower().endswith(".xml")]
                if not xml_candidates:
                    print(f"Advertencia: No se encontró archivo .xml en {self.model_path}")
                    return
                xml_path = os.path.join(self.model_path, xml_candidates[0])
            else:
                self._load_metadata(os.path.dirname(self.model_path))

            try:
                import openvino as ov
                core = ov.Core()
                self._ov_compiled = core.compile_model(
                    xml_path,
                    "CPU",
                    {
                        "PERFORMANCE_HINT": "LATENCY",
                        "INFERENCE_NUM_THREADS": self.num_threads,
                    },
                )
                self._ov_output = self._ov_compiled.output(0)
                self.backend = "openvino"
                print(f"Modelo OpenVINO cargado exitosamente ({xml_path}).")
                return
            except Exception as e:
                print(f"Error cargando modelo OpenVINO: {e}")
                return

        # 2. ONNX Runtime (.onnx)
        if self.model_path.lower().endswith(".onnx"):
            try:
                import onnxruntime as ort
                opts = ort.SessionOptions()
                opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
                self._ort_session = ort.InferenceSession(
                    self.model_path,
                    sess_options=opts,
                    providers=["CPUExecutionProvider"],
                )
                self._ort_input_name = self._ort_session.get_inputs()[0].name
                self.backend = "onnxruntime"
                print(f"Modelo ONNX Runtime cargado exitosamente ({self.model_path}).")
                return
            except Exception as e:
                print(f"Error cargando modelo ONNX: {e}")
                return

        # 3. PyTorch / Ultralytics (.pt) — importación diferida para no exigir PyTorch en producción
        try:
            from ultralytics import YOLO
            self.model = YOLO(self.model_path)
            if isinstance(self.model.names, dict):
                self.names = {int(k): str(v) for k, v in self.model.names.items()}
            self.backend = "pytorch"
            print(f"Modelo YOLO PyTorch cargado exitosamente ({self.model_path}).")
        except Exception as e:
            print(f"Error al cargar el modelo YOLO: {e}")

    def is_loaded(self):
        """Verifica si algún backend de inferencia fue cargado correctamente."""
        return self.backend is not None

    @staticmethod
    def _letterbox(image, new_shape=(640, 640), color=(114, 114, 114)):
        h, w = image.shape[:2]
        scale = min(new_shape[0] / h, new_shape[1] / w)
        new_unpad = (int(round(w * scale)), int(round(h * scale)))
        dw = (new_shape[1] - new_unpad[0]) / 2.0
        dh = (new_shape[0] - new_unpad[1]) / 2.0

        if (w, h) != new_unpad:
            resized = cv2.resize(image, new_unpad, interpolation=cv2.INTER_LINEAR)
        else:
            resized = image

        top = int(round(dh - 0.1))
        bottom = int(round(dh + 0.1))
        left = int(round(dw - 0.1))
        right = int(round(dw + 0.1))
        padded = cv2.copyMakeBorder(
            resized, top, bottom, left, right, cv2.BORDER_CONSTANT, value=color
        )
        return padded, scale, (dw, dh)

    def _preprocess(self, bgr_image):
        padded, scale, (dw, dh) = self._letterbox(bgr_image, self.imgsz)
        rgb = cv2.cvtColor(padded, cv2.COLOR_BGR2RGB)
        blob = np.ascontiguousarray(rgb.transpose(2, 0, 1), dtype=np.float32) / 255.0
        return np.expand_dims(blob, axis=0), scale, (dw, dh)

    def _postprocess(self, raw_output, orig_shape, scale, pad):
        """Decodifica salida YOLOv8 (1, 4+nc, 8400) con NMS por clase."""
        dw, dh = pad
        orig_h, orig_w = orig_shape[:2]
        preds = np.squeeze(raw_output, axis=0).T  # (8400, 4 + nc)

        scores_all = preds[:, 4:]
        cls_ids = np.argmax(scores_all, axis=1)
        confs = scores_all[np.arange(len(preds)), cls_ids]

        mask = confs >= self.conf_threshold
        if not np.any(mask):
            return []

        boxes_xywh = preds[mask, :4]
        confs = confs[mask]
        cls_ids = cls_ids[mask]

        # NMS independiente por clase (equivalente a Ultralytics)
        detections = []
        for cls_id in np.unique(cls_ids):
            cls_mask = cls_ids == cls_id
            cls_boxes = boxes_xywh[cls_mask]
            cls_confs = confs[cls_mask]

            xywh_cv = np.column_stack([
                cls_boxes[:, 0] - cls_boxes[:, 2] / 2.0,
                cls_boxes[:, 1] - cls_boxes[:, 3] / 2.0,
                cls_boxes[:, 2],
                cls_boxes[:, 3],
            ]).tolist()

            indices = cv2.dnn.NMSBoxes(
                xywh_cv,
                cls_confs.tolist(),
                self.conf_threshold,
                self.iou_threshold,
            )
            if len(indices) == 0:
                continue

            for idx in np.array(indices).flatten():
                cx, cy, bw, bh = cls_boxes[idx]
                x1 = int(round(max(0.0, min(orig_w, (cx - bw / 2.0 - dw) / scale))))
                y1 = int(round(max(0.0, min(orig_h, (cy - bh / 2.0 - dh) / scale))))
                x2 = int(round(max(0.0, min(orig_w, (cx + bw / 2.0 - dw) / scale))))
                y2 = int(round(max(0.0, min(orig_h, (cy + bh / 2.0 - dh) / scale))))
                detections.append({
                    "cls_id": int(cls_id),
                    "clase": self.names.get(int(cls_id), str(int(cls_id))),
                    "confianza": round(float(cls_confs[idx]) * 100.0, 2),
                    "xyxy": (x1, y1, x2, y2),
                })

        detections.sort(key=lambda item: item["confianza"], reverse=True)
        return detections

    @staticmethod
    def _draw_detections(bgr_image, detections):
        """Dibuja cajas limpias y legibles escaladas a la resolución de la imagen."""
        annotated = bgr_image.copy()
        if not detections:
            return annotated

        h, w = annotated.shape[:2]
        line_thickness = max(2, int(round(min(h, w) * 0.003)))
        font_scale = max(0.55, min(1.4, min(h, w) / 950.0))
        font_thickness = max(1, line_thickness - 1)

        for det in detections:
            x1, y1, x2, y2 = det["xyxy"]
            color = CLASS_COLORS_BGR.get(det["cls_id"], (158, 25, 85))
            label = f"{det['clase']} {det['confianza'] / 100.0:.2f}"

            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, line_thickness, cv2.LINE_AA)

            (tw, th), baseline = cv2.getTextSize(
                label, cv2.FONT_HERSHEY_SIMPLEX, font_scale, font_thickness
            )
            pad_x = max(4, line_thickness * 2)
            pad_y = max(4, line_thickness * 2)
            text_y_top = max(0, y1 - th - pad_y * 2)
            text_y_bottom = text_y_top + th + pad_y * 2
            text_x_right = min(w, x1 + tw + pad_x * 2)

            cv2.rectangle(annotated, (x1, text_y_top), (text_x_right, text_y_bottom), color, -1)
            cv2.putText(
                annotated,
                label,
                (x1 + pad_x, text_y_bottom - pad_y - baseline // 2),
                cv2.FONT_HERSHEY_SIMPLEX,
                font_scale,
                (255, 255, 255),
                font_thickness,
                cv2.LINE_AA,
            )

        return annotated

    def _infer_frame(self, bgr_frame):
        """Ejecuta inferencia en un frame BGR y devuelve (detecciones, frame_anotado)."""
        if self.backend == "openvino":
            blob, scale, pad = self._preprocess(bgr_frame)
            infer_req = self._ov_compiled.create_infer_request()
            raw_out = infer_req.infer({0: blob})[self._ov_output]
            detections = self._postprocess(raw_out, bgr_frame.shape, scale, pad)
            annotated = self._draw_detections(bgr_frame, detections)
            return detections, annotated

        if self.backend == "onnxruntime":
            blob, scale, pad = self._preprocess(bgr_frame)
            raw_out = self._ort_session.run(None, {self._ort_input_name: blob})[0]
            detections = self._postprocess(raw_out, bgr_frame.shape, scale, pad)
            annotated = self._draw_detections(bgr_frame, detections)
            return detections, annotated

        # Backend PyTorch / Ultralytics
        resultados = self.model.predict(
            source=bgr_frame,
            save=False,
            show=False,
            conf=self.conf_threshold,
            iou=self.iou_threshold,
            verbose=False,
        )
        detections = []
        if len(resultados) > 0:
            for box in resultados[0].boxes:
                cls_id = int(box.cls[0])
                detections.append({
                    "cls_id": cls_id,
                    "clase": self.names.get(cls_id, str(cls_id)),
                    "confianza": round(float(box.conf[0]) * 100.0, 2),
                })
            annotated = resultados[0].plot()
        else:
            annotated = bgr_frame
        return detections, annotated

    def procesar_imagen(self, ruta_imagen, ruta_resultado):
        """
        Ejecuta la predicción sobre una imagen y guarda el resultado anotado.
        Retorna una tupla con (num_detecciones, detecciones).
        """
        if not self.is_loaded():
            raise ValueError("El modelo no está cargado.")

        bgr_image = cv2.imread(ruta_imagen)
        if bgr_image is None:
            raise ValueError(f"No se pudo leer la imagen: {os.path.basename(ruta_imagen)}")

        detections, imagen_anotada = self._infer_frame(bgr_image)
        cv2.imwrite(ruta_resultado, imagen_anotada)

        salida = [{"clase": d["clase"], "confianza": d["confianza"]} for d in detections]
        return len(salida), salida

    def procesar_video(self, ruta_video, ruta_resultado, task_id=None, progress_callback=None):
        """
        Ejecuta la predicción sobre un video frame por frame (con stride configurable para CPU)
        y guarda el resultado recodificado en H.264 compatible con web.
        """
        if not self.is_loaded():
            raise ValueError("El modelo no está cargado.")

        cap = cv2.VideoCapture(ruta_video)
        if not cap.isOpened():
            raise ValueError(f"No se pudo abrir el archivo de video: {os.path.basename(ruta_video)}")

        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = cap.get(cv2.CAP_PROP_FPS)
        if fps == 0 or fps != fps:
            fps = 30.0

        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        ruta_temporal = ruta_resultado + ".tmp.mp4"

        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(ruta_temporal, fourcc, fps, (width, height))

        num_frames_con_detecciones = 0
        detecciones_dict = {}
        last_detections = []
        frame_count = 0

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            if frame_count % self.video_frame_stride == 0 or self.backend == "pytorch":
                detections, frame_anotado = self._infer_frame(frame)
                last_detections = detections
            else:
                detections = last_detections
                frame_anotado = self._draw_detections(frame, last_detections)

            if detections:
                num_frames_con_detecciones += 1
                for det in detections:
                    nombre_clase = det["clase"]
                    confianza = det["confianza"]
                    if nombre_clase not in detecciones_dict or confianza > detecciones_dict[nombre_clase]:
                        detecciones_dict[nombre_clase] = confianza

            out.write(frame_anotado)
            frame_count += 1

            if progress_callback and total_frames > 0:
                if frame_count % 5 == 0 or frame_count == total_frames:
                    progress = int((frame_count / total_frames) * 100)
                    progress_callback(task_id, progress)

        cap.release()
        out.release()

        # Re-codificar a H.264 para compatibilidad web (Chrome/Edge/Safari/móviles)
        try:
            ffmpeg_cmd = 'ffmpeg'
            try:
                import imageio_ffmpeg
                ffmpeg_cmd = imageio_ffmpeg.get_ffmpeg_exe()
            except ImportError:
                pass

            cmd = [
                ffmpeg_cmd, '-y', '-i', ruta_temporal,
                '-vcodec', 'libx264', '-movflags', 'faststart',
                '-pix_fmt', 'yuv420p', '-acodec', 'aac', ruta_resultado
            ]
            subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

            if os.path.exists(ruta_temporal):
                os.remove(ruta_temporal)
        except Exception as e:
            print(f"Error al re-codificar con ffmpeg: {e}. Usando video sin recodificar.")
            if os.path.exists(ruta_temporal):
                os.replace(ruta_temporal, ruta_resultado)

        detecciones = [{"clase": k, "confianza": v} for k, v in detecciones_dict.items()]
        return num_frames_con_detecciones, detecciones
