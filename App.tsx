import React from "react";
import { StyleSheet, View } from "react-native";
import { Provider as PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { DialogosProvider } from "./src/components/ui/Dialogos";

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <DialogosProvider>
          <View style={styles.container}>
            <AppNavigator />
          </View>
        </DialogosProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
