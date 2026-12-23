import "./global.css";
import React from "react";
import { Provider as PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { DialogosProvider } from "./src/components/ui/Dialogos";
import { TemaProvider } from "./src/ui/tema";

export default function App() {
  return (
    <SafeAreaProvider>
      <TemaProvider>
        <PaperProvider>
          <DialogosProvider>
            <AppNavigator />
          </DialogosProvider>
        </PaperProvider>
      </TemaProvider>
    </SafeAreaProvider>
  );
}
