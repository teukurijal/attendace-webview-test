'use client';

import { useState, useEffect, useRef } from 'react';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
}

interface AttendanceData {
  employeeId: string;
  location: LocationData | null;
  photo: string | null;
  timestamp: string;
  type: 'clock-in' | 'clock-out';
}

export default function AttendanceApp() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [employeeId, setEmployeeId] = useState('');
  const [attendanceType, setAttendanceType] = useState<'clock-in' | 'clock-out'>('clock-in');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isLocationEnabled, setIsLocationEnabled] = useState(false);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    getCurrentLocation();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessage('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setIsLocationEnabled(true);
        setMessage('Location acquired successfully');
      },
      (error) => {
        setMessage(`Location error: ${error.message}`);
        setIsLocationEnabled(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 600000
      }
    );
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraEnabled(true);
        setMessage('Camera enabled successfully');
      }
    } catch (error) {
      setMessage(`Camera error: ${error}`);
      setIsCameraEnabled(false);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context && video.videoWidth > 0 && video.videoHeight > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);
      
      const photoDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setPhoto(photoDataUrl);
      setMessage('Photo captured successfully');

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        setIsCameraEnabled(false);
      }
    }
  };

  const submitAttendance = async () => {
    if (!employeeId.trim()) {
      setMessage('Please enter your Employee ID');
      return;
    }

    if (!location) {
      setMessage('Location is required. Please enable location access.');
      return;
    }

    if (!photo) {
      setMessage('Photo is required. Please capture your photo.');
      return;
    }

    setLoading(true);
    
    const attendanceData: AttendanceData = {
      employeeId: employeeId.trim(),
      location,
      photo,
      timestamp: new Date().toISOString(),
      type: attendanceType
    };

    try {
      console.log('Attendance Data:', attendanceData);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setMessage(`${attendanceType === 'clock-in' ? 'Clock In' : 'Clock Out'} submitted successfully!`);
      
      setEmployeeId('');
      setPhoto(null);
      getCurrentLocation();
      
    } catch (error) {
      setMessage(`Error submitting attendance: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        
        <div className="bg-blue-600 text-white p-6 text-center">
          <h1 className="text-2xl font-bold">Employee Attendance</h1>
          <p className="text-blue-100 mt-1">Clock In / Clock Out System</p>
        </div>

        <div className="p-6 space-y-6">
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Employee ID</label>
            <input
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your employee ID"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Attendance Type</label>
            <select
              value={attendanceType}
              onChange={(e) => setAttendanceType(e.target.value as 'clock-in' | 'clock-out')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="clock-in">Clock In</option>
              <option value="clock-out">Clock Out</option>
            </select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Location</span>
              <span className={`text-xs px-2 py-1 rounded ${isLocationEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {isLocationEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            
            {location ? (
              <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                <p>Lat: {location.latitude.toFixed(6)}</p>
                <p>Lng: {location.longitude.toFixed(6)}</p>
                <p>Accuracy: ±{Math.round(location.accuracy)}m</p>
              </div>
            ) : (
              <button
                onClick={getCurrentLocation}
                className="w-full bg-blue-100 text-blue-700 py-2 px-4 rounded-md hover:bg-blue-200 transition-colors"
              >
                Get Current Location
              </button>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Photo Verification</span>
              <span className={`text-xs px-2 py-1 rounded ${photo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {photo ? 'Captured' : 'Required'}
              </span>
            </div>
            
            {!photo && !isCameraEnabled && (
              <button
                onClick={startCamera}
                className="w-full bg-green-100 text-green-700 py-2 px-4 rounded-md hover:bg-green-200 transition-colors"
              >
                Open Camera
              </button>
            )}

            {isCameraEnabled && (
              <div className="space-y-3">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full rounded-lg"
                  style={{ maxHeight: '200px' }}
                />
                <button
                  onClick={capturePhoto}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
                >
                  Capture Photo
                </button>
              </div>
            )}

            {photo && (
              <div className="space-y-2">
                <img
                  src={photo}
                  alt="Captured"
                  className="w-full rounded-lg"
                  style={{ maxHeight: '200px', objectFit: 'cover' }}
                />
                <button
                  onClick={() => {setPhoto(null); startCamera();}}
                  className="w-full bg-gray-100 text-gray-700 py-1 px-4 rounded-md hover:bg-gray-200 transition-colors text-sm"
                >
                  Retake Photo
                </button>
              </div>
            )}
          </div>

          <button
            onClick={submitAttendance}
            disabled={loading || !employeeId.trim() || !location || !photo}
            className={`w-full py-3 px-4 rounded-md font-medium transition-colors ${
              loading || !employeeId.trim() || !location || !photo
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? 'Submitting...' : `Submit ${attendanceType === 'clock-in' ? 'Clock In' : 'Clock Out'}`}
          </button>

          {message && (
            <div className={`p-3 rounded-md text-sm ${
              message.includes('error') || message.includes('Error')
                ? 'bg-red-100 text-red-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {message}
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}
