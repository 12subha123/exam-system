import React, { useEffect, useRef, useState } from 'react';
import { ComputerVisionManager } from '../utils/computerVision';

/**
 * Proctor Overlay Component
 * Displays webcam feed with real-time cheating detection
 * Monitors face, pose, and suspicious behavior during exam
 */
const ProctorOverlay = ({ examId, resultId, onCheatDetected }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const managerRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [detections, setDetections] = useState([]);
  const [error, setError] = useState('');
  const [retrying, setRetrying] = useState(false);

  /**
   * Initialize webcam and computer vision
   */
  useEffect(() => {
    const initializeCamera = async () => {
      try {
        setRetrying(false);
        console.log('Requesting camera access...');

        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true,
          audio: false 
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
          setError('');
          console.log('Camera ready');

          setTimeout(async () => {
            try {
              const manager = new ComputerVisionManager();
              managerRef.current = manager;
              
              console.log('Loading vision models...');
              const initialized = await manager.initialize(videoRef.current, canvasRef.current);
              if (initialized) {
                setIsInitialized(true);
                manager.startMonitoring();
                console.log('Monitoring active');

                manager.onDetection((detection) => {
                  console.log('Detection:', detection);
                  setDetections(prev => [...prev, detection].slice(-5));
                  onCheatDetected?.(detection);
                });
              }
            } catch (err) {
              console.error('Vision error:', err);
              setError('Detection unavailable (exam continues)');
            }
          }, 500);
        }
      } catch (err) {
        console.warn('Camera unavailable (proceeding without proctor):', err.name);
        setCameraActive(false);
        setError('');
      }
    };

    initializeCamera();

    // Cleanup
    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      if (managerRef.current) {
        managerRef.current.stopMonitoring();
      }
    };
  }, [onCheatDetected]);

  const handleRetry = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    if (managerRef.current) {
      managerRef.current.stopMonitoring();
    }
    setError('');
    setCameraActive(false);
    setIsInitialized(false);
    setDetections([]);
    managerRef.current = null;
    
    setTimeout(async () => {
      try {
        console.log('Retrying camera...');
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true,
          audio: false 
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
          setError('');
          console.log('Camera restored');

          setTimeout(async () => {
            try {
              const manager = new ComputerVisionManager();
              managerRef.current = manager;
              const initialized = await manager.initialize(videoRef.current, canvasRef.current);
              if (initialized) {
                setIsInitialized(true);
                manager.startMonitoring();
                manager.onDetection((detection) => {
                  setDetections(prev => [...prev, detection].slice(-5));
                  onCheatDetected?.(detection);
                });
              }
            } catch (err) {
              setError('Vision unavailable');
            }
          }, 500);
        }
      } catch (err) {
        setCameraActive(false);
        setError('Retry failed');
      }
    }, 500);
  };

  // Don't render overlay if camera is not active
  if (!cameraActive) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      width: '320px',
      minHeight: '240px',
      backgroundColor: '#000',
      border: '2px solid #fbbf24',
      borderRadius: 8,
      zIndex: 1000,
      padding: 8,
      boxShadow: '0 0 20px rgba(251, 191, 36, 0.3)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Status Badge */}
      <div style={{
        position: 'absolute',
        top: 12,
        left: 12,
        background: cameraActive ? '#10b981' : '#ef4444',
        color: 'white',
        padding: '6px 10px',
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 600,
        zIndex: 1001,
      }}>
        {cameraActive ? '🟢 MONITORING' : cameraActive === false && !error ? '⏳ LOADING...' : '❌ OFFLINE'}
      </div>

      {/* Main Content */}
      {!error ? (
        <>
          {/* Video Feed */}
          <video
            ref={videoRef}
            style={{
              width: '100%',
              height: '224px',
              borderRadius: 6,
              transform: 'scaleX(-1)',
              objectFit: 'cover',
              backgroundColor: '#111',
            }}
            autoPlay
            playsInline
            muted
            onPlay={() => console.log('Video playing')}
            onLoadedMetadata={() => console.log('Video metadata loaded')}
          />

          {/* Canvas for detections overlay */}
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              width: '304px',
              height: '224px',
              borderRadius: 6,
            }}
            width={640}
            height={480}
          />

          {/* Detection Alerts */}
          {detections.length > 0 && (
            <div style={{
              position: 'absolute',
              top: 40,
              right: 8,
              background: 'rgba(239, 68, 68, 0.95)',
              color: 'white',
              padding: '8px 10px',
              borderRadius: 4,
              fontSize: 10,
              fontWeight: 600,
              zIndex: 1001,
              border: '2px solid #dc2626',
            }}>
              ⚠️ {detections[detections.length - 1].type}
            </div>
          )}
        </>
      ) : (
        <div style={{
          width: '100%',
          height: '224px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 16,
          textAlign: 'center',
          color: '#fff',
          gap: 10,
        }}>
          <div style={{ fontSize: 28 }}>📷</div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#fbbf24', lineHeight: 1.3 }}>
            Camera Access Error
          </div>
          <div style={{ fontSize: 10, color: '#ccc', lineHeight: 1.4 }}>
            {error.includes('denied') 
              ? '💡 Allow camera access in your browser settings.'
              : error.includes('not found') 
              ? '💡 No camera detected. Exam continues without proctoring.'
              : error.includes('in use')
              ? '💡 Camera is in use by another app. Close it and retry.'
              : error}
          </div>
          <button
            onClick={handleRetry}
            style={{
              padding: '6px 12px',
              background: '#fbbf24',
              color: '#000',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 600,
              marginTop: 6,
            }}
          >
            🔄 Retry Camera
          </button>
          <div style={{ fontSize: 9, color: '#999', marginTop: 4 }}>
            Exam continues without camera
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div style={{
          background: '#ef4444',
          color: 'white',
          padding: '6px 8px',
          fontSize: 10,
          borderRadius: '0 0 6px 6px',
          zIndex: 1001,
          marginTop: 'auto',
        }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
};

export default ProctorOverlay;
