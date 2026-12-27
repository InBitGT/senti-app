import { Stack } from "expo-router";

export default function ConfigLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="tenant" />
      <Stack.Screen name="users" />
      <Stack.Screen name="prep_station" />
      <Stack.Screen name="subscription" />
      <Stack.Screen name="plans" />
      <Stack.Screen name="addons" />
      <Stack.Screen name="workspaces" />
      <Stack.Screen name="members" />
      <Stack.Screen name="modules" />
    </Stack>
  );
}
