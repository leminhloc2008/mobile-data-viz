/* eslint-disable no-bitwise */
import { useMemo, useState, useCallback } from "react";
import { PermissionsAndroid, Platform } from "react-native";
import * as ExpoDevice from "expo-device";
// @ts-ignore - Type declaration is in types/react-native-base64.d.ts
import base64 from "react-native-base64";
import { BleError, BleManager, Characteristic, Device } from "react-native-ble-plx";
import { SensorData } from "../types/sensor.types";

const DATA_SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const DISTANCE_CHARACTERISTIC_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

const bleManager = new BleManager();

interface BLEHookReturn {
  allDevices: Device[];
  connectedDevice: Device | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected';
  latestSensorData: SensorData | null;
  requestPermissions: () => Promise<boolean>;
  scanForPeripherals: () => void;
  connectToDevice: (device: Device) => Promise<void>;
  disconnectDevice: () => Promise<void>;
  stopScan: () => void;
}

function useBLE(): BLEHookReturn {
  const [allDevices, setAllDevices] = useState<Device[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<Device | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [latestSensorData, setLatestSensorData] = useState<SensorData | null>(null);

  const requestAndroid31Permissions = async () => {
    const bluetoothScanPermission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      {
        title: "Bluetooth Scan Permission",
        message: "This app needs Bluetooth scan permission to find sensors",
        buttonPositive: "OK",
      }
    );
    const bluetoothConnectPermission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      {
        title: "Bluetooth Connect Permission", 
        message: "This app needs Bluetooth connect permission to connect to sensors",
        buttonPositive: "OK",
      }
    );
    const fineLocationPermission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: "Location Permission",
        message: "Bluetooth Low Energy requires Location permission",
        buttonPositive: "OK",
      }
    );

    return (
      bluetoothScanPermission === "granted" &&
      bluetoothConnectPermission === "granted" &&
      fineLocationPermission === "granted"
    );
  };

  const requestPermissions = async () => {
    if (Platform.OS === "android") {
      if ((ExpoDevice.platformApiLevel ?? -1) < 31) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: "Location Permission",
            message: "Bluetooth Low Energy requires Location permission",
            buttonPositive: "OK",
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const isAndroid31PermissionsGranted = await requestAndroid31Permissions();
        return isAndroid31PermissionsGranted;
      }
    } else {
      return true;
    }
  };

  const isDuplicateDevice = (devices: Device[], nextDevice: Device) =>
    devices.findIndex((device) => nextDevice.id === device.id) > -1;

  const scanForPeripherals = useCallback(() => {
    setAllDevices([]); // Clear previous devices
    
    bleManager.startDeviceScan(null, null, (error, device) => {
      if (error) {
        console.log("Scan error:", error);
        return;
      }

      if (
        device &&
        (device.localName === "Distance-Sensor" || 
         device.name === "Distance-Sensor" ||
         device.localName?.includes("ESP32") ||
         device.name?.includes("ESP32"))
      ) {
        setAllDevices((prevState: Device[]) => {
          if (!isDuplicateDevice(prevState, device)) {
            return [...prevState, device];
          }
          return prevState;
        });
      }
    });
  }, []);

  const stopScan = useCallback(() => {
    bleManager.stopDeviceScan();
  }, []);

  const connectToDevice = async (device: Device) => {
    try {
      setConnectionStatus('connecting');
      const deviceConnection = await bleManager.connectToDevice(device.id);
      setConnectedDevice(deviceConnection);
      await deviceConnection.discoverAllServicesAndCharacteristics();
      bleManager.stopDeviceScan();
      setConnectionStatus('connected');
      startStreamingData(deviceConnection);
    } catch (e) {
      console.log("FAILED TO CONNECT", e);
      setConnectionStatus('disconnected');
      setConnectedDevice(null);
    }
  };

  const disconnectDevice = async () => {
    if (connectedDevice) {
      try {
        await connectedDevice.cancelConnection();
        setConnectedDevice(null);
        setConnectionStatus('disconnected');
        setLatestSensorData(null);
      } catch (error) {
        console.log("Error disconnecting:", error);
      }
    }
  };

  const onDataUpdate = useCallback((
    error: BleError | null,
    characteristic: Characteristic | null
  ) => {
    if (error) {
      console.log("Data update error:", error);
      return;
    } else if (!characteristic?.value) {
      console.log("No Data was received");
      return;
    }

    try {
      const rawData = base64.decode(characteristic.value);
      console.log("Raw sensor data:", rawData);
      
      // Parse distance data - assuming format is a number as string
      const distanceValue = parseFloat(rawData);
      
      if (!isNaN(distanceValue)) {
        const sensorData: SensorData = {
          port: 1, // Default to port 1 for BLE connection
          timestamp: new Date().toISOString(),
          sensorType: "distance",
          value: distanceValue,
          unit: "cm", // Assuming centimeters, adjust as needed
          samplingRate: 1000 // Default sampling rate
        };
        
        setLatestSensorData(sensorData);
      }
    } catch (parseError) {
      console.log("Error parsing sensor data:", parseError);
    }
  }, []);

  const startStreamingData = async (device: Device) => {
    if (device) {
      try {
        device.monitorCharacteristicForService(
          DATA_SERVICE_UUID,
          DISTANCE_CHARACTERISTIC_UUID,
          onDataUpdate
        );
      } catch (error) {
        console.log("Error starting data stream:", error);
      }
    } else {
      console.log("No Device Connected");
    }
  };

  return {
    allDevices,
    connectedDevice,
    connectionStatus,
    latestSensorData,
    requestPermissions,
    scanForPeripherals,
    connectToDevice,
    disconnectDevice,
    stopScan,
  };
}

export default useBLE;