# CarboScan AI — Production Deployment & Operations Guide

This document details the production infrastructure, Coolify configuration, DNS setup, OpenVINO FP16 optimization, resource limits, monitoring, update workflow, and rollback procedures for **CarboScan AI v1.0.3** on the Hostinger VPS.

---

## 1. Production Infrastructure

| Parameter | Value |
| --- | --- |
| **Provider / Plan** | Hostinger VPS KVM 2 (`2 vCPU`, `8 GB RAM`, `100 GB NVMe`) |
| **Hostname / IP** | `srv2139628.hstgr.cloud` / `194.195.86.135` |
| **OS / Architecture** | Ubuntu 24.04 LTS (`x86_64`, CPU-only inference) |
| **Orchestrator** | Coolify v4.7.10 (`https://coolify.civiltechia.cloud`) |
| **Reverse Proxy & SSL** | Traefik + Let's Encrypt automatic TLS (`carboscan.civiltechia.cloud`) |
| **Monitoring** | Uptime Kuma (`https://monitor.civiltechia.cloud`) |
| **Coolify Destination** | `CivilTechIA` → `production` → `CarboScan AI` |
| **Coolify Resource ID** | `sgiknvxmznju92a3yje2kwzw` |
| **Production URL** | `https://carboscan.civiltechia.cloud` |
| **GitHub Repository** | `JaGuzmanT/CarbDetect` (`main`, private, via GitHub App `civil-tech-i-a-deploy`) |

---

## 2. Application Architecture & Runtime Requirements

- **Stack**: Python 3.11 (`python:3.11-slim-bookworm`), Flask 3.1.3 + `ProxyFix` (Traefik-aware), Gunicorn (`1` worker × `4` gthread threads, `--timeout 300`), OpenVINO Runtime (`CPU`, `PERFORMANCE_HINT=LATENCY`, `OPENVINO_THREADS=2`), OpenCV Headless, NumPy, `ffmpeg` (H.264 video transcoding), FileLock.
- **Database**: None required.
- **AI Model**: YOLOv8 (`43.6M` parameters, 2 classes: `Carbonated_concrete`, `No_carbonated_concrete`) exported to **OpenVINO FP16 IR** (`model/best_l3_openvino_model/`), stored directly as regular Git objects (no Git LFS required, zero PyTorch/CUDA in production).
  - `best_l3.bin` (`83.22 MB`) SHA-256: `B82B92E96817D2580A1EC237E86540EFA7FFBBDA7CDCAF632C63689E27A72A8A`
  - `best_l3.xml` (`0.47 MB`) SHA-256: `EAF3CE408CAB57C74D0928205DF121944FED9C8FE1BA9C418DEAB77DA912BEE3`
- **Internal Port**: `1616` (bound to `0.0.0.0:1616` inside container; never exposed directly to Internet — routed strictly via Traefik on ports 80/443).
- **Security**: Non-root container user (`appuser`), HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`), in-memory raster image validation (`cv2.imdecode`) and video integrity validation before inference, UUID filenames, backups and logs isolated in `/app/data` outside `/static/`.
- **Healthcheck**: `GET /health` returns HTTP `200` with `{"backend":"openvino","model_loaded":true,"status":"ok","version":"1.0.3"}` without incrementing visit counters.
- **Persistent Storage**: `/app/data` (stores `stats.json`, `cleanup_service.log`, and `backups/`).
- **Temporary Files**: `/app/static/uploads` and `/app/static/results` are automatically cleaned by `CleanupService` (retention: `48 h` images, `24 h` videos).

---

## 3. Pre-Deployment Verification (DNS & GitHub App)

### 3.1 DNS Configuration (`civiltechia.cloud`)
Verified on Hostinger authoritative DNS, Cloudflare (`1.1.1.1`), and Google (`8.8.8.8`):

| Type | Name | Content | TTL |
| --- | --- | --- | --- |
| `A` | `carboscan` | `194.195.86.135` | `300` |

```bash
dig +short carboscan.civiltechia.cloud @1.1.1.1
dig +short carboscan.civiltechia.cloud @8.8.8.8
```

### 3.2 GitHub App (`civil-tech-i-a-deploy`)
`JaGuzmanT/CarbDetect` is authorized under the existing GitHub App installation `civil-tech-i-a-deploy` (reused alongside `Carbodepth_WebApp` and `VehicleMEX_app_1.0`; no duplicate GitHub App created).

---

## 4. Coolify Resource Configuration

Configured inside **`CivilTechIA` → `production` → `CarboScan AI`**:

| Setting | Value |
| --- | --- |
| **Source** | Private Repository via GitHub App `civil-tech-i-a-deploy` |
| **Repository / Branch** | `JaGuzmanT/CarbDetect` / `main` |
| **Build Pack** | `Dockerfile` (Base Directory: `/`, Dockerfile Location: `/Dockerfile`) |
| **Domain** | `https://carboscan.civiltechia.cloud` |
| **Ports Exposes** | `1616` |
| **Ports Mappings** | *(Empty — Traefik manages external HTTPS)* |
| **Auto Deploy** | Enabled (`Deploy on push (webhooks)`) after initial production verification |

### Environment Variables
| Key | Value | Purpose |
| --- | --- | --- |
| `MODEL_PATH` | `model/best_l3_openvino_model` | Selects OpenVINO FP16 IR model |
| `DATA_DIR` | `/app/data` | Persistent storage for `stats.json`, logs, and backups |
| `MAX_INFERENCE_WORKERS` | `1` | Serializes heavy inference tasks to protect shared vCPUs |
| `OPENVINO_THREADS` | `2` | Caps OpenVINO CPU threads on the 2 vCPU host |
| `VIDEO_FRAME_STRIDE` | `2` | Analyzes every 2nd video frame on CPU while keeping smooth overlays |
| `ENABLE_BACKUP` | `true` | Archives expired files in `/app/data/backups` before deletion |

### Persistent Storage (Coolify → Storages)
- **Volume Name**: `carboscan-data` (`sgiknvxmznju92a3yje2kwzw-carboscan-data`)
- **Destination Path**: `/app/data`

### Healthcheck (Coolify → Healthcheck)
- **Method / URL**: `GET http://localhost:1616/health`
- **Expected Return Code**: `200`
- **Interval / Timeout / Start Period / Retries**: `30s` / `10s` / `20s` / `3`

### Container Resource Limits (Backed by Production Measurements)
Measured container RAM: `176.8 MiB` idle, `228.3 MiB` post-concurrent inference; host memory `1.8 GiB / 7.8 GiB` (`5.9 GiB` available) alongside CarboDepth (`264.2 MiB`), Coolify, Traefik, and Uptime Kuma:
- **Memory Limit**: `1536M` (`1.5 GiB` hard cap — gives headroom for large video frames)
- **Memory Reservation**: `512M`
- **CPU Limit**: `1.5` vCPU (preserves capacity for CarboDepth, Traefik, Coolify, and monitoring)

---

## 5. Production Verification Checklist

1. **TLS & Healthcheck**:
   ```bash
   curl -I https://carboscan.civiltechia.cloud/
   curl -s https://carboscan.civiltechia.cloud/health
   ```
   Expected: HTTP `200`, valid Let's Encrypt certificate, security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`), and `{"backend":"openvino","model_loaded":true,"status":"ok","version":"1.0.3"}`.
2. **Real Inference Check**:
   - Upload `PXL_20240502_200413428.jpg` on `https://carboscan.civiltechia.cloud`.
   - Expected: completion in ~`1.8–2.3 s`, detections `Carbonated_concrete` (~`74.5 %`) and `No_carbonated_concrete` (~`36.1 %`, `31.9 %`), valid annotated image download, and CSV export.
3. **Upload Security Check**:
   - Uploading a non-image payload named `.jpg` returns HTTP `400` and writes nothing to `static/uploads/`.
4. **Persistence & Restart Recovery**:
   - Restart **CarboScan AI** from Coolify, verify healthcheck passes on Attempt 1 and `total_visits` in `/app/data/stats.json` persists.
5. **Sibling Services Check**:
   - Confirm `https://carbodepth.civiltechia.cloud/health` returns `200`, and Coolify (`https://coolify.civiltechia.cloud`) + Uptime Kuma (`https://monitor.civiltechia.cloud`) remain unaffected.

---

## 6. Monitoring (Uptime Kuma)

Add a monitor in `https://monitor.civiltechia.cloud`:

| Field | Value |
| --- | --- |
| **Monitor Type** | `HTTP(s) - Keyword` (or `HTTP(s)`) |
| **Friendly Name** | `CarboScan AI` |
| **URL** | `https://carboscan.civiltechia.cloud/health` |
| **Keyword** | `"model_loaded":true` |
| **Heartbeat Interval** | `60` seconds |
| **Retries** | `3` |
| **Heartbeat Retry Interval** | `30` seconds |
| **SSL/TLS Validation** | Enabled (do not ignore certificate errors) |
| **Notification** | `CivilTechIA Alerts` (Telegram) |

Using `/health` validates both HTTPS/Traefik routing and OpenVINO model readiness without incrementing visitor statistics or triggering inference.

---

## 7. Routine Update Procedure

1. Run local tests before pushing:
   ```bash
   python -m unittest discover -s tests -v
   ```
2. Bump static asset cache-busters (`?v=...`) in `templates/base.html` whenever CSS/JS/images change.
3. Commit and push to `main`:
   ```bash
   git add <files>
   git commit -m "Describe change"
   git push origin main
   ```
4. With **Auto Deploy** enabled, Coolify pulls `main`, builds the new image, waits for `/health` (`200`), and switches Traefik traffic with zero downtime.

---

## 8. Rollback Procedure

### Option A — Instant Rollback in Coolify (Recommended, < 1 minute)
1. Open **Coolify → `CivilTechIA` → `production` → `CarboScan AI` → Deployments**.
2. Select the last known healthy deployment and click **Rollback**.
3. Verify `GET https://carboscan.civiltechia.cloud/health` returns HTTP `200`.

### Option B — Git Revert Rollback
```bash
git log -n 5 --oneline
git revert <bad_commit_sha>
git push origin main
```
Coolify automatically builds and deploys the reverted commit without rewriting Git history.

---

## 9. Troubleshooting

| Symptom | Likely Cause | Resolution |
| --- | --- | --- |
| `model_loaded: false` in `/health` | Missing `model/best_l3_openvino_model/best_l3.bin` | Verify Git clone and `COPY model/best_l3_openvino_model` in build logs |
| `404` on `/status/<task_id>` | Gunicorn configured with `--workers > 1` | Keep `--workers 1 --threads 4` so in-memory `tasks` dictionary stays shared |
| Slow video processing on CPU | High FPS or resolution video | Increase `VIDEO_FRAME_STRIDE` to `3` in Coolify Environment Variables |
| Visit count resets after redeploy | `/app/data` volume detached | Verify volume `carboscan-data` → `/app/data` in Coolify → Storages |
| `413 Request Entity Too Large` | File exceeds `100 MB` or Traefik limit | Keep uploads ≤ `100 MB` |
