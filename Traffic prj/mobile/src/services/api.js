import { API_BASE } from './config';

export const setWeather = async (weather) => {
  const res = await fetch(`${API_BASE}/controls/weather`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ weather })
  });
  return res.json();
};

export const setTrafficLoad = async (loadFactor) => {
  const res = await fetch(`${API_BASE}/controls/load`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ load_factor: loadFactor })
  });
  return res.json();
};

export const setTriggerThreshold = async (threshold) => {
  const res = await fetch(`${API_BASE}/controls/threshold`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trigger_threshold: threshold })
  });
  return res.json();
};

export const dispatchEmergency = async (origin, destination) => {
  const res = await fetch(`${API_BASE}/emergency/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination })
  });
  return res.json();
};

export const clearEmergency = async () => {
  const res = await fetch(`${API_BASE}/emergency/clear`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  return res.json();
};

export const setSignalOverride = async (junctionId, mode) => {
  const res = await fetch(`${API_BASE}/controls/override`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ junction_id: junctionId, mode })
  });
  return res.json();
};
