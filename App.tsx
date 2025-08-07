// App.tsx - Updated with BLE Provider
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import TabNavigation from './src/components/common/TabNavigation';
import { DataProvider } from './src/contexts/DataContext';
import { FunctionBlocksProvider } from './src/contexts/FunctionBlocksContext';
import { BLEProvider } from './src/contexts/BLEContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <BLEProvider>
        <DataProvider>
          <FunctionBlocksProvider>
            <NavigationContainer>
              <TabNavigation />
              <StatusBar style="auto" />
            </NavigationContainer>
          </FunctionBlocksProvider>
        </DataProvider>
      </BLEProvider>
    </SafeAreaProvider>
  );
}