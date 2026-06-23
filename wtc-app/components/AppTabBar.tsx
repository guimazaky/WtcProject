import { Feather } from "@expo/vector-icons";
import { getCurrentUserRole, isOperatorRole } from "@/lib/session";
import { router, usePathname } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

type FeatherIconName = keyof typeof Feather.glyphMap;
type TabHref = "/messages" | "/campaigns" | "/banner-ai" | "/settings";

const navItems: {
  href: TabHref;
  matchPaths: string[];
  label: string;
  icon: FeatherIconName;
}[] = [
  {
    href: "/messages",
    matchPaths: ["/messages"],
    label: "Mensagens",
    icon: "message-square",
  },
  {
    href: "/campaigns",
    matchPaths: ["/campaigns"],
    label: "Campanhas",
    icon: "bar-chart-2",
  },
  {
    href: "/banner-ai",
    matchPaths: ["/banner-ai"],
    label: "IA",
    icon: "zap",
  },
  {
    href: "/settings",
    matchPaths: ["/settings"],
    label: "Configurações",
    icon: "settings",
  },
];

export function AppTabBar() {
  const pathname = usePathname();
  const isOperator = isOperatorRole(getCurrentUserRole());
  const shouldHideTabBar = pathname.startsWith("/conversation/");
  const visibleNavItems = navItems.filter(
    (item) => item.href !== "/banner-ai" || isOperator
  );

  if (shouldHideTabBar) {
    return null;
  }

  return (
    <View className="border-t border-[#D5DBE1] bg-[#F8FAFC] px-4 pb-3 pt-2">
      <View className="h-[68px] flex-row items-center justify-between">
        {visibleNavItems.map((item) => {
          const isActive = item.matchPaths.includes(pathname);

          return (
            <Pressable
              className="h-[58px] flex-1 items-center justify-center "
              key={item.href}
              onPress={() => router.push(item.href)}
            >
              <View
                style={[
                  styles.iconPill,
                  isActive ? styles.iconPillActive : styles.iconPillInactive,
                ]}
              >
                <Feather
                  color={isActive ? "#FFFFFF" : "#66717C"}
                  name={item.icon}
                  size={19}
                />
              </View>
              <Text
                className={`text-[11px] font-bold ${
                  isActive ? "text-[#F97300]" : "text-[#66717C]"
                }`}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    alignItems: "center",
    borderRadius: 999,
    height: 32,
    justifyContent: "center",
    marginBottom: 4,
    overflow: "hidden",
    width: 48,
  },
  iconPillActive: {
    backgroundColor: "#F97300",
  },
  iconPillInactive: {
    backgroundColor: "transparent",
  },
});
