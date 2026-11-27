"""
ASFRA Main Backend Server (Flask + Flask-SocketIO)
Integrates Modules 101, 102, 103, 104, 106, 107
Broadcasting sub-100ms WebSocket telemetry streaming.
"""

import time
import threading
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit

from modules.perception import PerceptionEngine
from modules.pressure import PressureEngine
from modules.wave_predictor import WavePredictorEngine
from modules.swarm_engine import SwarmRedistributionEngine
from modules.emergency import EmergencyHyperPriorityEngine
from modules.analytics import AnalyticsEngine

app = Flask(__name__)
app.config['SECRET_KEY'] = 'asfra-patent-secret-2026'
CORS(app, resources={r"/*": {"origins": "*"}})
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# Initialize ASFRA Engine Instances
perception_engine = PerceptionEngine()
pressure_engine = PressureEngine()
wave_predictor = WavePredictorEngine(v_wave_kmh=15.0, warning_lead_time_sec=120)
swarm_engine = SwarmRedistributionEngine(trigger_threshold=0.72)
emergency_engine = EmergencyHyperPriorityEngine()
analytics_engine = AnalyticsEngine()

# Global State Simulation Parameters
sim_state = {
    'load_factor': 1.0,           # Traffic load multiplier (0.5x to 2.5x)
    'weather': 'clear',           # 'clear', 'rain', 'fog', 'storm'
    'trigger_threshold': 0.72,    # ASFRA trigger P_r threshold
    'emergency_active': False,
    'emergency_origin': None,
    'emergency_dest': None,
    'selected_camera': 'J1',
    'manual_signal_overrides': {} # {junction_id: 'GREEN' | 'RED' | None}
}

logs_buffer = []

def add_log(category, message, severity='INFO'):
    log_entry = {
        'id': len(logs_buffer) + 1,
        'timestamp': round(time.time(), 3),
        'time_str': time.strftime("%H:%M:%S", time.localtime()),
        'category': category,
        'message': message,
        'severity': severity
    }
    logs_buffer.append(log_entry)
    if len(logs_buffer) > 100:
        logs_buffer.pop(0)

# Add initial log
add_log('SYSTEM', 'ASFRA Backend Server initialized. All 6 patent modules active.', 'SUCCESS')


def simulation_loop():
    """Background thread running at 10Hz (every 100ms) for real-time telemetry broadcast."""
    print("ASFRA Simulation Thread Started (10Hz telemetry stream).")
    
    while True:
        try:
            # 1. Perception Layer (Module 101)
            camera_feeds = perception_engine.get_all_camera_feeds(
                load_factor=sim_state['load_factor'],
                emergency_active=sim_state['emergency_active'],
                emergency_junction=sim_state['emergency_origin']
            )

            # 2. Dynamic Pressure Score Engine (Module 102)
            pressures = pressure_engine.compute_all_junction_pressures(
                all_perception_data=camera_feeds,
                weather=sim_state['weather'],
                emergency_junction=sim_state['emergency_origin'] if sim_state['emergency_active'] else None
            )

            # Apply manual signal overrides if any
            for j_id, mode in sim_state['manual_signal_overrides'].items():
                if mode == 'RED' and j_id in pressures:
                    pressures[j_id]['P_r'] = min(1.0, pressures[j_id]['P_r'] + 0.35)
                elif mode == 'GREEN' and j_id in pressures:
                    pressures[j_id]['P_r'] = max(0.0, pressures[j_id]['P_r'] - 0.30)

            # 3. Traffic Wave Predictor (Module 103)
            wave_analysis = wave_predictor.record_and_analyze(
                junction_pressures=pressures,
                critical_threshold=sim_state['trigger_threshold']
            )

            # Log new alerts if generated
            for alert in wave_analysis.get('preemptive_alerts', []):
                add_log('WAVE_PREDICTOR', alert['message'], 'WARNING')

            # 4. ASFRA Swarm Redistribution Engine (Module 104)
            swarm_engine.trigger_threshold = sim_state['trigger_threshold']
            swarm_data = swarm_engine.compute_swarm_redistribution(junction_pressures=pressures)

            # Log new diversions
            for div in swarm_data.get('active_diversions', []):
                if sim_state.get('_last_diversion_j') != div['origin_junction']:
                    add_log(
                        'SWARM_ACO',
                        f"P(r) breach ({div['origin_pressure']:.2f} >= {sim_state['trigger_threshold']}). "
                        f"Rerouting {div['split_to_bypass_pct']}% traffic via {div['recommended_bypass']}!",
                        'CRITICAL'
                    )
                    sim_state['_last_diversion_j'] = div['origin_junction']

            # 5. Emergency Hyper-Priority (Module 106)
            emergency_status = emergency_engine.get_emergency_status()

            # 6. Admin & City Analytics Engine (Module 107)
            analytics_data = analytics_engine.compute_system_analytics(
                junction_pressures=pressures,
                swarm_data=swarm_data,
                perception_data=camera_feeds
            )

            # Combined Telemetry Payload
            telemetry = {
                'timestamp': round(time.time(), 3),
                'sim_state': sim_state,
                'camera_feeds': camera_feeds,
                'pressures': pressures,
                'wave_analysis': wave_analysis,
                'swarm_data': swarm_data,
                'emergency_status': emergency_status,
                'analytics': analytics_data,
                'recent_logs': logs_buffer[-15:]
            }

            # Broadcast via WebSocket sub-100ms
            socketio.emit('telemetry_update', telemetry)

        except Exception as e:
            print(f"Error in simulation loop: {e}")

        time.sleep(0.10)  # 100ms update cycle (10 Hz)


# REST API Endpoints

@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        'status': 'ONLINE',
        'system': 'AI-Based Predictive Traffic Redistribution System (ASFRA)',
        'patent_modules': ['101', '102', '103', '104', '106', '107'],
        'sim_state': sim_state
    })

@app.route('/api/controls/weather', methods=['POST'])
def update_weather():
    data = request.json or {}
    new_weather = data.get('weather', 'clear')
    if new_weather in ['clear', 'rain', 'fog', 'storm']:
        sim_state['weather'] = new_weather
        add_log('WEATHER', f"Weather state changed to '{new_weather.upper()}'. W_f updated to {pressure_engine.compute_junction_pressure({'junction_id':'J1'}, weather=new_weather)['weather_factor']}", 'INFO')
        return jsonify({'success': True, 'weather': new_weather})
    return jsonify({'success': False, 'error': 'Invalid weather state'}), 400

@app.route('/api/controls/load', methods=['POST'])
def update_load():
    data = request.json or {}
    load = float(data.get('load_factor', 1.0))
    sim_state['load_factor'] = max(0.5, min(2.5, load))
    add_log('SIMULATION', f"Traffic load multiplier set to {sim_state['load_factor']}x", 'INFO')
    return jsonify({'success': True, 'load_factor': sim_state['load_factor']})

@app.route('/api/controls/threshold', methods=['POST'])
def update_threshold():
    data = request.json or {}
    threshold = float(data.get('trigger_threshold', 0.72))
    sim_state['trigger_threshold'] = max(0.40, min(0.95, threshold))
    add_log('SWARM_ENGINE', f"ASFRA trigger threshold T_trigger set to {sim_state['trigger_threshold']:.2f}", 'INFO')
    return jsonify({'success': True, 'trigger_threshold': sim_state['trigger_threshold']})

@app.route('/api/emergency/dispatch', methods=['POST'])
def dispatch_emergency():
    data = request.json or {}
    origin = data.get('origin', 'J1')
    destination = data.get('destination', 'J5')
    
    sim_state['emergency_active'] = True
    sim_state['emergency_origin'] = origin
    sim_state['emergency_dest'] = destination
    
    status = emergency_engine.dispatch_emergency_vehicle(origin=origin, destination=destination)
    add_log('EMERGENCY_HYPER', f"DISPATCH: Emergency Vehicle spawned at {origin} bound for {destination}. Sub-5ms signal override ACTIVE across corridor {status['corridor_path']}!", 'CRITICAL')
    return jsonify({'success': True, 'emergency_status': status})

@app.route('/api/emergency/clear', methods=['POST'])
def clear_emergency():
    sim_state['emergency_active'] = False
    sim_state['emergency_origin'] = None
    sim_state['emergency_dest'] = None
    status = emergency_engine.clear_emergency()
    add_log('EMERGENCY_HYPER', "Emergency vehicle cleared corridor. Traffic signals restored to normal ASFRA pressure-balanced timing.", 'SUCCESS')
    return jsonify({'success': True, 'emergency_status': status})

@app.route('/api/controls/override', methods=['POST'])
def set_signal_override():
    data = request.json or {}
    j_id = data.get('junction_id')
    mode = data.get('mode') # 'GREEN', 'RED', 'RESET'
    if j_id:
        if mode in ['GREEN', 'RED']:
            sim_state['manual_signal_overrides'][j_id] = mode
            add_log('SIGNAL_CONTROL', f"Manual signal override on {j_id} set to {mode}", 'WARNING')
        else:
            sim_state['manual_signal_overrides'].pop(j_id, None)
            add_log('SIGNAL_CONTROL', f"Manual signal override cleared for {j_id}", 'INFO')
        return jsonify({'success': True, 'overrides': sim_state['manual_signal_overrides']})
    return jsonify({'success': False, 'error': 'Missing junction_id'}), 400

@socketio.on('connect')
def handle_connect():
    print("Client connected to ASFRA WebSocket stream.")
    emit('system_info', {'connected': True, 'server': 'ASFRA Patent Backend 1.0'})

@socketio.on('disconnect')
def handle_disconnect():
    print("Client disconnected from ASFRA WebSocket.")

if __name__ == '__main__':
    # Start background simulation thread
    sim_thread = threading.Thread(target=simulation_loop, daemon=True)
    sim_thread.start()
    
    print("Starting ASFRA Flask-SocketIO Server on port 5000...")
    socketio.run(app, host='0.0.0.0', port=5000, debug=False)
