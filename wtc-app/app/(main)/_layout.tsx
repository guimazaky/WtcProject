import { hasCurrentSession } from "@/lib/session";
import { AppTabBar } from "@/components/AppTabBar";
import { Redirect, Slot } from "expo-router";
import { StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MainLayout() {
  if (!hasCurrentSession()) {
    return <Redirect href="/login" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />

      <View className="flex-1 bg-white">
        <Slot />
      </View>

      <AppTabBar />
    </SafeAreaView>
  );
}
