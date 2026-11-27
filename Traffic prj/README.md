# AI-Based Predictive Traffic Redistribution System (ASFRA)

Production-Ready Full-Stack Implementation based on Patent Specifications #101-107.

## Architecture & Tech Stack
- **Backend**: Python (Flask + Flask-SocketIO), NumPy, sub-100ms WebSocket stream telemetry.
- **Frontend**: React + Vite, Tailwind CSS, HTML5 Canvas 60FPS City Map Engine, Lucide Icons, Recharts.

---

## Core Patent Modules Implemented
1. **Module 101 (Perception Layer)**: Synthetic multi-camera CCTV stream generator simulating 6 key city junctions using multi-class YOLO11 vehicle detectors (Car, Bus, Truck, Motorcycle, Bicycle) and Emergency Vehicle detection.
2. **Module 102 (Dynamic Pressure Score Engine)**: Implements patent formula for unified score $P(r) \in [0.0, 1.0]$ combining vehicle density $D(r)$, wait time $W(r)$, incoming flow $F_{in}(r)$, emergency proximity $E(r)$, weather degradation $W_f$, and localized $CO_2$ density $C(r)$.
3. **Module 103 (Traffic Wave Predictor)**: Time-series rate-of-change analysis ($dP/dt$) using kinematic shockwave propagation model with wave speed $v_{wave} = 15\text{ km/h}$, generating pre-emptive congestion alerts 120 seconds in advance.
4. **Module 104 (ASFRA Swarm Redistribution Engine)**: Ant-Colony Optimization (ACO) algorithm with dynamic pheromone tracking $\tau(r)$ and inverse pressure weighting $(\alpha, \beta)$ to calculate route allocation probabilities and automatically trigger traffic split redistribution when $P(r) \ge T_{trigger} (0.72)$.
5. **Module 106 (Emergency Vehicle Hyper-Priority)**: Sub-5ms siren/visual emergency vehicle recognition module that overrides traffic light phases instantly and executes multi-junction wave-front pre-clearance 2-3 downstream intersections ahead.
6. **Module 107 (Admin & City Analytics Engine)**: Computes $CO_2$ emission savings in kg/hr, average trip delay reductions (%), and fuel efficiency index.

---

## How to Run

### 1. Start Backend Server
```bash
cd backend
pip install -r requirements.txt
python app.py
```
*Backend runs on `http://localhost:5000` with WebSocket telemetry at 10Hz.*

### 2. Start Frontend Dashboard
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`.*
