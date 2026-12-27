import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { isUnseenNew, useNewBadgeStore } from "@/src/store/useNewBadgeStore";
import { Module } from "@/src/types";
import { getIcon } from "@/src/utils";
import { usePathname } from "expo-router";
import { Pressable, View } from "react-native";
import { styles } from "./DrawerItem.styles";

export function DrawerItem({
  mod,
  onNavigate,
  isChild = false,
}: {
  mod: Module;
  onNavigate: (path: string) => void;
  isChild?: boolean;
}) {
  const pathname = usePathname();
  const isActive = pathname === mod.path;
  const IconComponent = getIcon(mod.icon);
  const seen = useNewBadgeStore((s) => s.seen);
  const markSeen = useNewBadgeStore((s) => s.markSeen);
  const showDot = isUnseenNew(mod, seen);

  const handlePress = () => {
    markSeen(mod);
    onNavigate(mod.path);
  };

  return (
    <Pressable onPress={handlePress}>
      {({ pressed }) => (
        <HStack
          style={[
            styles.item,
            isChild && styles.itemChild,
            isActive && styles.itemActive,
            pressed && !isActive && styles.itemPressed,
          ]}
        >
          <IconComponent
            size={18}
            color={isActive ? "#6366f1" : "#94a3b8"}
            strokeWidth={isActive ? 2.5 : 1.8}
          />
          <Text style={[styles.itemText, isActive && styles.itemTextActive]}>
            {mod.name}
          </Text>
          {showDot && <View style={styles.newDot} />}
        </HStack>
      )}
    </Pressable>
  );
}
