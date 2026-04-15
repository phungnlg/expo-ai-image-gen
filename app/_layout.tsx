import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0F172A" },
          headerTintColor: "#F8FAFC",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: "#0F172A" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "AI Virtual Staging" }} />
        <Stack.Screen
          name="style-selection"
          options={{ title: "Choose Style" }}
        />
        <Stack.Screen name="result" options={{ title: "Staged Result" }} />
      </Stack>
    </>
  );
}
