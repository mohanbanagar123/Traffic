import React, { useEffect, useState } from 'react';
import { subscribeToTelemetry, socket } from './services/socket';
import MobileHeader from './components/MobileHeader';
import BottomNav from './components/BottomNav';
import DriverMap from './components/DriverMap';
import MobileCctv from './components/MobileCctv';
import EmergencySiren from './components/EmergencySiren';
import MobileAnalytics from './components/MobileAnalytics';
import MobileControls from './components/MobileControls';

export default function App() {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [telemetry, setTelemetry] = useState(null);
  const [selectedJunction, setSelectedJunction] = useState('J1');
  const [activeTab, setActiveTab] = useState('MAP'); // MAP | CCTV | EMERGENCY | ANALYTICS | CONTROLS

  useEffect(() => {
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    if (socket.connected) {
      setIsConnected(true);
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    const unsubscribe = subscribeToTelemetry((data) => {
      setTelemetry(data);
      setIsConnected(true);
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      unsubscribe();
    };
  }, []);

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'MAP':
        return (
          <DriverMap
            telemetry={telemetry}
            selectedJunction={selectedJunction}
            onSelectJunction={setSelectedJunction}
          />
        );
      case 'CCTV':
        return (
          <MobileCctv
            telemetry={telemetry}
            selectedJunction={selectedJunction}
            onSelectJunction={setSelectedJunction}
          />
        );
      case 'EMERGENCY':
        return <EmergencySiren telemetry={telemetry} />;
      case 'ANALYTICS':
        return <MobileAnalytics telemetry={telemetry} />;
      case 'CONTROLS':
        return <MobileControls telemetry={telemetry} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      <MobileHeader isConnected={isConnected} telemetry={telemetry} />

      <main className="flex-1 w-full overflow-y-auto">
        {renderActiveTab()}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
