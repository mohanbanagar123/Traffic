"""
Module 101: Perception Layer (ASFRA)
YOLO11 Multi-Class Vehicle & Emergency Detection Pipeline
"""

import random
import time
import numpy as np

# PCU Weights based on Patent Specification
PCU_WEIGHTS = {
    'car': 1.0,
    'bus': 2.5,
    'truck': 3.0,
    'motorcycle': 0.5,
    'bicycle': 0.2,
    'emergency': 1.5
}

CLASS_COLORS = {
    'car': '#3B82F6',        # Blue
    'bus': '#F59E0B',        # Amber
    'truck': '#8B5CF6',      # Purple
    'motorcycle': '#10B981', # Emerald
    'bicycle': '#06B6D4',    # Cyan
    'emergency': '#EF4444'   # Red
}

class CameraFeed:
    def __init__(self, camera_id, junction_id, name):
        self.camera_id = camera_id
        self.junction_id = junction_id
        self.name = name
        self.tracked_vehicles = []
        self._init_synthetic_vehicles()

    def _init_synthetic_vehicles(self):
        # Create initial set of vehicles per camera
        self.tracked_vehicles = []
        num_vehicles = random.randint(8, 22)
        for i in range(num_vehicles):
            self.tracked_vehicles.append(self._generate_vehicle(i))

    def _generate_vehicle(self, v_id=None, is_emergency=False):
        if is_emergency:
            v_type = 'emergency'
        else:
            v_type = random.choices(
                ['car', 'bus', 'truck', 'motorcycle', 'bicycle'],
                weights=[0.55, 0.12, 0.08, 0.20, 0.05]
            )[0]
        
        # Bounding box coordinates (normalized 0-1)
        w = random.uniform(0.08, 0.18) if v_type in ['bus', 'truck'] else random.uniform(0.05, 0.12)
        h = random.uniform(0.08, 0.16) if v_type in ['bus', 'truck'] else random.uniform(0.04, 0.10)
        x = random.uniform(0.05, 0.95 - w)
        y = random.uniform(0.10, 0.90 - h)
        
        speed = random.uniform(10.0, 65.0) if v_type != 'emergency' else random.uniform(60.0, 95.0)
        confidence = round(random.uniform(0.88, 0.99), 2)
        
        return {
            'id': f"V-{self.junction_id}-{v_id if v_id is not None else random.randint(100, 999)}",
            'class': v_type,
            'confidence': confidence,
            'bbox': [round(x, 4), round(y, 4), round(w, 4), round(h, 4)],
            'speed': round(speed, 1),
            'direction': random.choice(['NB', 'SB', 'EB', 'WB']),
            'pcu': PCU_WEIGHTS[v_type],
            'color': CLASS_COLORS[v_type]
        }

    def update_frame(self, load_factor=1.0, emergency_active=False, target_junction=None):
        """Simulate real-time video frame object tracking & detection movement."""
        updated = []
        has_emergency = False
        
        # Spawn emergency vehicle if requested for this junction
        if emergency_active and self.junction_id == target_junction:
            if not any(v['class'] == 'emergency' for v in self.tracked_vehicles):
                ev = self._generate_vehicle(random.randint(900, 999), is_emergency=True)
                updated.append(ev)
                has_emergency = True

        for v in self.tracked_vehicles:
            # Shift bounding box slightly to simulate 30FPS video tracking
            dx = random.uniform(-0.01, 0.01) * load_factor
            dy = random.uniform(-0.015, 0.015) * load_factor
            
            new_x = max(0.02, min(0.88, v['bbox'][0] + dx))
            new_y = max(0.05, min(0.85, v['bbox'][1] + dy))
            
            # Update speed with small noise
            v['speed'] = max(5.0, min(110.0, round(v['speed'] + random.uniform(-2.0, 2.0), 1)))
            v['bbox'] = [round(new_x, 4), round(new_y, 4), v['bbox'][2], v['bbox'][3]]
            
            if v['class'] == 'emergency':
                has_emergency = True
                
            updated.append(v)
            
        # Dynamically adjust vehicle density based on load_factor
        target_count = int(14 * load_factor)
        if len(updated) < target_count:
            updated.append(self._generate_vehicle(random.randint(100, 899)))
        elif len(updated) > target_count + 5 and len(updated) > 5:
            # Drop a non-emergency vehicle
            for i, veh in enumerate(updated):
                if veh['class'] != 'emergency':
                    updated.pop(i)
                    break
                    
        self.tracked_vehicles = updated
        
        # Compute summary metrics for Module 101
        counts = {c: 0 for c in PCU_WEIGHTS}
        total_pcu = 0.0
        for v in self.tracked_vehicles:
            counts[v['class']] += 1
            total_pcu += v['pcu']
            
        avg_speed = np.mean([v['speed'] for v in self.tracked_vehicles]) if self.tracked_vehicles else 45.0

        return {
            'camera_id': self.camera_id,
            'junction_id': self.junction_id,
            'camera_name': self.name,
            'timestamp': round(time.time(), 3),
            'fps': round(random.uniform(29.4, 30.2), 1),
            'detections': self.tracked_vehicles,
            'vehicle_counts': counts,
            'total_vehicles': len(self.tracked_vehicles),
            'total_pcu': round(total_pcu, 2),
            'avg_speed_kmh': round(float(avg_speed), 1),
            'has_emergency': has_emergency
        }


class PerceptionEngine:
    def __init__(self):
        self.junction_names = {
            'J1': 'J1: Central Metro Junction',
            'J2': 'J2: North Expressway Hub',
            'J3': 'J3: East Commercial Corridor',
            'J4': 'J4: South Bypass Interchange',
            'J5': 'J5: West Tech Avenue',
            'J6': 'J6: Harbor Logistics Port'
        }
        self.cameras = {j_id: CameraFeed(f"CAM-{j_id}", j_id, name) for j_id, name in self.junction_names.items()}

    def get_all_camera_feeds(self, load_factor=1.0, emergency_active=False, emergency_junction=None):
        feeds = {}
        for j_id, cam in self.cameras.items():
            feeds[j_id] = cam.update_frame(
                load_factor=load_factor,
                emergency_active=emergency_active,
                target_junction=emergency_junction
            )
        return feeds
