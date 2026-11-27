"""
Module 102: Dynamic Pressure Score Engine (ASFRA)
Computes unified pressure score P(r) in [0.0, 1.0] per junction approach.
Formula: P(r) = (w1*D + w2*W + w3*F_in + w4*E + w6*C) * W_f
"""

import numpy as np

WEATHER_FACTORS = {
    'clear': 1.00,
    'rain': 1.25,
    'fog': 1.45,
    'storm': 1.65
}

class PressureEngine:
    def __init__(self):
        # Component weights summing to 1.0
        self.weights = {
            'density': 0.30,
            'wait_time': 0.25,
            'incoming_flow': 0.20,
            'emergency': 0.10,
            'co2': 0.15
        }
        self.capacity_pcu_max = 35.0   # Max PCU before jam
        self.max_wait_time_sec = 120.0 # Max wait time cutoff
        self.max_incoming_flow = 25.0  # Max incoming PCU/min
        self.co2_baseline_ppm = 350.0  # Clean air baseline
        self.co2_max_ppm = 850.0       # Heavy pollution threshold

    def compute_junction_pressure(self, perception_data, incoming_flow=0.0, weather='clear', has_emergency=False):
        """
        Calculates normalized P(r) score and component breakdown for a junction.
        """
        pcu = perception_data.get('total_pcu', 10.0)
        avg_speed = perception_data.get('avg_speed_kmh', 40.0)
        
        # 1. Density Score D(r)
        D = min(1.0, pcu / self.capacity_pcu_max)
        
        # 2. Wait Time Score W(r) - derived inverse of speed and density
        estimated_delay_sec = max(0.0, (1.0 - (avg_speed / 70.0)) * 90.0 * (1.0 + D * 0.5))
        W = min(1.0, estimated_delay_sec / self.max_wait_time_sec)
        
        # 3. Incoming Flow F_in(r)
        F_in = min(1.0, incoming_flow / self.max_incoming_flow)
        
        # 4. Emergency Proximity Penalty E(r)
        E = 1.0 if has_emergency else 0.0
        
        # 5. CO2 Accumulation C(r)
        # CO2 increases as vehicle count increases and speed decreases
        estimated_co2 = self.co2_baseline_ppm + (pcu * 14.5) + (max(0, 45.0 - avg_speed) * 4.2)
        estimated_co2 = max(self.co2_baseline_ppm, min(self.co2_max_ppm, estimated_co2))
        C = (estimated_co2 - self.co2_baseline_ppm) / (self.co2_max_ppm - self.co2_baseline_ppm)
        
        # 6. Weather Degradation Multiplier W_f
        W_f = WEATHER_FACTORS.get(weather.lower(), 1.00)
        
        # Base weighted sum
        base_score = (
            self.weights['density'] * D +
            self.weights['wait_time'] * W +
            self.weights['incoming_flow'] * F_in +
            self.weights['emergency'] * E +
            self.weights['co2'] * C
        )
        
        # Apply weather degradation factor
        P_raw = base_score * W_f
        
        # Clamp P(r) strictly to [0.0, 1.0]
        P_r = max(0.0, min(1.0, float(P_raw)))
        
        return {
            'junction_id': perception_data['junction_id'],
            'P_r': round(P_r, 4),
            'weather_factor': W_f,
            'components': {
                'density_D': round(float(D), 4),
                'wait_time_W': round(float(W), 4),
                'incoming_flow_F': round(float(F_in), 4),
                'emergency_E': round(float(E), 4),
                'co2_C': round(float(C), 4)
            },
            'raw_metrics': {
                'pcu': pcu,
                'delay_sec': round(estimated_delay_sec, 1),
                'co2_ppm': round(estimated_co2, 1),
                'speed_kmh': avg_speed
            }
        }

    def compute_all_junction_pressures(self, all_perception_data, weather='clear', emergency_junction=None):
        pressures = {}
        junction_ids = list(all_perception_data.keys())
        
        for j_id, p_data in all_perception_data.items():
            # Incoming flow estimated from adjacent nodes' PCU
            adj_pcu = [all_perception_data[other]['total_pcu'] for other in junction_ids if other != j_id]
            avg_adj_pcu = float(np.mean(adj_pcu)) if adj_pcu else 10.0
            incoming_flow = avg_adj_pcu * 0.6
            
            has_emergency = (j_id == emergency_junction) or p_data.get('has_emergency', False)
            
            pressures[j_id] = self.compute_junction_pressure(
                p_data,
                incoming_flow=incoming_flow,
                weather=weather,
                has_emergency=has_emergency
            )
            
        return pressures
