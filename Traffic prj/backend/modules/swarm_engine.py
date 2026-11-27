"""
Module 104: ASFRA Swarm Redistribution Engine
Ant-Colony Pheromone Scoring tau(r) & Inverse Pressure Weighting (alpha, beta)
Trigger Threshold T_trigger = 0.72
"""

import numpy as np

class SwarmRedistributionEngine:
    def __init__(self, trigger_threshold=0.72, alpha=1.2, beta=2.0, rho=0.15):
        self.trigger_threshold = trigger_threshold
        self.alpha = alpha   # Pheromone weight exponent
        self.beta = beta     # Inverse pressure heuristic weight exponent
        self.rho = rho       # Pheromone evaporation rate (15%)
        
        # Pheromone matrix per route segment: tau(r) in range [0.1, 10.0]
        # Alternate route graph for 6 junctions
        self.routes = {
            'J1': [{'id': 'R-J1-Direct', 'target': 'J1', 'bypass_via': None, 'dist_km': 2.1},
                   {'id': 'R-J1-Bypass-J4', 'target': 'J1', 'bypass_via': 'J4', 'dist_km': 3.4},
                   {'id': 'R-J1-Bypass-J5', 'target': 'J1', 'bypass_via': 'J5', 'dist_km': 3.1}],
            'J2': [{'id': 'R-J2-Direct', 'target': 'J2', 'bypass_via': None, 'dist_km': 1.8},
                   {'id': 'R-J2-Bypass-J3', 'target': 'J2', 'bypass_via': 'J3', 'dist_km': 2.9}],
            'J3': [{'id': 'R-J3-Direct', 'target': 'J3', 'bypass_via': None, 'dist_km': 2.5},
                   {'id': 'R-J3-Bypass-J2', 'target': 'J3', 'bypass_via': 'J2', 'dist_km': 3.2},
                   {'id': 'R-J3-Bypass-J6', 'target': 'J3', 'bypass_via': 'J6', 'dist_km': 3.8}],
            'J4': [{'id': 'R-J4-Direct', 'target': 'J4', 'bypass_via': None, 'dist_km': 3.0},
                   {'id': 'R-J4-Bypass-J5', 'target': 'J4', 'bypass_via': 'J5', 'dist_km': 4.1}],
            'J5': [{'id': 'R-J5-Direct', 'target': 'J5', 'bypass_via': None, 'dist_km': 2.2},
                   {'id': 'R-J5-Bypass-J1', 'target': 'J5', 'bypass_via': 'J1', 'dist_km': 3.5}],
            'J6': [{'id': 'R-J6-Direct', 'target': 'J6', 'bypass_via': None, 'dist_km': 4.0},
                   {'id': 'R-J6-Bypass-J3', 'target': 'J6', 'bypass_via': 'J3', 'dist_km': 5.2}]
        }
        
        # Initialize pheromones tau(r)
        self.pheromones = {}
        for j_id, r_list in self.routes.items():
            for r in r_list:
                self.pheromones[r['id']] = 1.0  # Initial baseline pheromone

    def compute_swarm_redistribution(self, junction_pressures):
        """
        Runs ACO inverse pressure weighting to decide split probabilities for traffic.
        """
        active_diversions = []
        vms_displays = []
        route_probabilities = {}

        # 1. Update Pheromones (Evaporation + Deposit based on inverse pressure)
        for j_id, r_list in self.routes.items():
            for r in r_list:
                r_id = r['id']
                target_j = r['bypass_via'] if r['bypass_via'] else j_id
                target_P = junction_pressures.get(target_j, {}).get('P_r', 0.5)
                
                # Evaporation
                self.pheromones[r_id] = (1.0 - self.rho) * self.pheromones[r_id]
                
                # Deposit pheromone inversely proportional to pressure (less pressure -> more deposit)
                delta_tau = 0.5 / (target_P + 0.05)
                self.pheromones[r_id] = max(0.1, min(10.0, self.pheromones[r_id] + delta_tau * 0.1))

        # 2. Compute probabilities for each junction's candidate routes
        for j_id, r_list in self.routes.items():
            j_pressure = junction_pressures.get(j_id, {}).get('P_r', 0.0)
            
            numerators = []
            for r in r_list:
                r_id = r['id']
                tau = self.pheromones[r_id]
                
                # Target junction pressure for this route option
                target_j = r['bypass_via'] if r['bypass_via'] else j_id
                target_P = junction_pressures.get(target_j, {}).get('P_r', 0.5)
                
                # Heuristic desirability eta(r) = 1 / (P(r) + 0.01)
                eta = 1.0 / (target_P + 0.01)
                
                num = (tau ** self.alpha) * (eta ** self.beta)
                numerators.append(num)
                
            denom = sum(numerators) if sum(numerators) > 0 else 1.0
            probs = [n / denom for n in numerators]
            
            # Format route probabilities
            route_probabilities[j_id] = []
            for i, r in enumerate(r_list):
                route_probabilities[j_id].append({
                    'route_id': r['id'],
                    'bypass_via': r['bypass_via'],
                    'distance_km': r['dist_km'],
                    'pheromone_tau': round(self.pheromones[r['id']], 3),
                    'allocation_probability': round(probs[i], 4),
                    'split_percentage': round(probs[i] * 100, 1)
                })

            # 3. Check Trigger Condition P(r) >= T_trigger (0.72)
            if j_pressure >= self.trigger_threshold:
                # Find best bypass route (highest allocation probability excluding direct)
                bypass_options = [opt for opt in route_probabilities[j_id] if opt['bypass_via'] is not None]
                if bypass_options:
                    best_bypass = max(bypass_options, key=lambda x: x['allocation_probability'])
                    
                    diversion_event = {
                        'origin_junction': j_id,
                        'origin_pressure': j_pressure,
                        'trigger_threshold': self.trigger_threshold,
                        'recommended_bypass': best_bypass['bypass_via'],
                        'split_to_bypass_pct': best_bypass['split_percentage'],
                        'estimated_time_saved_min': round((j_pressure - 0.3) * 18.0, 1),
                        'status': 'ACTIVE_DIVERSION'
                    }
                    active_diversions.append(diversion_event)
                    
                    # Generate dynamic VMS card text
                    vms_text = (
                        f"VMS-{j_id}: ALERT! {j_id} PRESSURE CRITICAL (P={j_pressure:.2f}) | "
                        f"DIVERT {best_bypass['split_percentage']}% TRAFFIC VIA {best_bypass['bypass_via']} | "
                        f"EST SAVINGS: -{diversion_event['estimated_time_saved_min']} MIN"
                    )
                    vms_displays.append({
                        'vms_id': f"VMS-NODE-{j_id}",
                        'junction_id': j_id,
                        'line1': f"ATTN: {j_id} CONGESTED (P={j_pressure:.2f})",
                        'line2': f"REROUTE VIA {best_bypass['bypass_via']} BYPASS",
                        'line3': f"SPLIT: {best_bypass['split_percentage']}% | EST SAVINGS: -{diversion_event['estimated_time_saved_min']}m",
                        'status': 'ACTIVE_REROUTE',
                        'raw_text': vms_text
                    })
            else:
                vms_displays.append({
                    'vms_id': f"VMS-NODE-{j_id}",
                    'junction_id': j_id,
                    'line1': f"{j_id} TRAFFIC FLOW NORMAL",
                    'line2': f"PRESSURE P={j_pressure:.2f} < THRESHOLD {self.trigger_threshold}",
                    'line3': f"PROCEED ON DIRECT ROUTE",
                    'status': 'NOMINAL',
                    'raw_text': f"VMS-{j_id}: FLOW NORMAL (P={j_pressure:.2f})"
                })

        return {
            'trigger_threshold': self.trigger_threshold,
            'active_diversions_count': len(active_diversions),
            'active_diversions': active_diversions,
            'route_probabilities': route_probabilities,
            'vms_displays': vms_displays,
            'aco_parameters': {'alpha': self.alpha, 'beta': self.beta, 'evaporation_rho': self.rho}
        }
