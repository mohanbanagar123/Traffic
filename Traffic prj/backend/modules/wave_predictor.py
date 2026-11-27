"""
Module 103: Traffic Wave Predictor (ASFRA)
Time-series rate-of-change analysis (dP/dt) & Kinematic Shockwave Propagation Model
v_wave = 15.0 km/h (4.167 m/s)
Pre-emptive congestion alerts 120 seconds ahead.
"""

import time
import numpy as np

class WavePredictorEngine:
    def __init__(self, v_wave_kmh=15.0, warning_lead_time_sec=120):
        self.v_wave_kmh = v_wave_kmh
        self.v_wave_ms = (v_wave_kmh * 1000.0) / 3600.0  # 4.167 m/s
        self.warning_lead_time_sec = warning_lead_time_sec
        self.history = {}  # {junction_id: list of (timestamp, P_r)}
        self.history_window = 10  # Store last 10 data points per junction

    def record_and_analyze(self, junction_pressures, critical_threshold=0.72):
        """
        Updates pressure history, calculates dP/dt, and predicts shockwaves.
        """
        now = time.time()
        analysis = {}
        alerts = []

        for j_id, p_info in junction_pressures.items():
            P_r = p_info['P_r']
            
            if j_id not in self.history:
                self.history[j_id] = []
                
            self.history[j_id].append((now, P_r))
            if len(self.history[j_id]) > self.history_window:
                self.history[j_id].pop(0)

            # Compute rate-of-change dP/dt
            hist = self.history[j_id]
            if len(hist) >= 2:
                dt = hist[-1][0] - hist[0][0]
                dP = hist[-1][1] - hist[0][1]
                dp_dt = (dP / dt) if dt > 0 else 0.0
            else:
                dp_dt = 0.0

            # Predict future pressure P(t + 120s)
            predicted_P_120s = P_r + (dp_dt * self.warning_lead_time_sec)
            predicted_P_120s = max(0.0, min(1.0, float(predicted_P_120s)))
            
            # Estimate time to reach critical threshold T_critical (0.72)
            if dp_dt > 0.0005 and P_r < critical_threshold:
                time_to_critical_sec = int((critical_threshold - P_r) / dp_dt)
            elif P_r >= critical_threshold:
                time_to_critical_sec = 0
            else:
                time_to_critical_sec = 999  # Safe / stable

            # Distance shockwave will travel in lead time window
            shockwave_dist_km = (self.v_wave_kmh * (self.warning_lead_time_sec / 3600.0))  # 0.5 km in 120s

            # Determine risk level
            if P_r >= critical_threshold or predicted_P_120s >= 0.85:
                risk_level = 'CRITICAL'
            elif predicted_P_120s >= critical_threshold or dp_dt > 0.002:
                risk_level = 'WARNING'
            elif dp_dt > 0.0008:
                risk_level = 'ELEVATED'
            else:
                risk_level = 'NOMINAL'

            analysis[j_id] = {
                'junction_id': j_id,
                'current_P': P_r,
                'dp_dt': round(dp_dt, 6),
                'predicted_P_120s': round(predicted_P_120s, 4),
                'time_to_critical_sec': time_to_critical_sec,
                'v_wave_kmh': self.v_wave_kmh,
                'shockwave_dist_meters': round(shockwave_dist_km * 1000.0, 1),
                'risk_level': risk_level
            }

            # Generate formal ASFRA pre-emptive alert if critical prediction occurs within 120s
            if risk_level in ['CRITICAL', 'WARNING'] and time_to_critical_sec <= self.warning_lead_time_sec:
                alerts.append({
                    'id': f"ALERT-{j_id}-{int(now)}",
                    'junction_id': j_id,
                    'timestamp': round(now, 2),
                    'risk_level': risk_level,
                    'time_remaining_sec': max(0, time_to_critical_sec),
                    'message': f"PRE-EMPTIVE CONGESTION ALERT: {j_id} predicted to breach T_trigger ({critical_threshold}) in {max(0, time_to_critical_sec)}s. Shockwave v_wave = 15 km/h.",
                    'shockwave_speed_kmh': self.v_wave_kmh,
                    'suggested_action': f"Activate Swarm Redistribution Engine (Module 104) to divert traffic from {j_id}."
                })

        return {
            'time_series_analysis': analysis,
            'preemptive_alerts': alerts,
            'v_wave_spec': f"{self.v_wave_kmh} km/h (Kinematic Wave Theory)"
        }
