import { useAnnouncements } from "@/src/hooks/useAnnouncements";
import { AnnouncementKind, AppAnnouncement } from "@/src/types";
import { Href, router } from "expo-router";
import { Megaphone, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Image, InteractionManager, Linking, Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "./AnnouncementModal.style";

const KINDS: Record<AnnouncementKind, { label: string; color: string }> = {
  promo: { label: "Promoción", color: "#f97316" },
  addon: { label: "Nuevo add-on", color: "#6366f1" },
  update: { label: "Novedad", color: "#0ea5e9" },
  info: { label: "Información", color: "#64748b" },
};

export function AnnouncementModal() {
  const { active, track } = useAnnouncements();
  const { mutate } = track;
  const [items, setItems] = useState<AppAnnouncement[]>([]);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!active.data?.length) return;
    const task = InteractionManager.runAfterInteractions(() => {
      setItems((prev) => (prev.length ? prev : active.data));
      setTimeout(() => setReady(true), 400);
    });
    return () => task.cancel();
  }, [active.data]);

  const current: AppAnnouncement | undefined = items[index];
  if (!current || !ready) return null;

  const kind = KINDS[current.kind] ?? KINDS.info;
  const isLast = index >= items.length - 1;
  const advance = () => (isLast ? setItems([]) : setIndex((i) => i + 1));
  const next = () => {
    mutate({ id: current.id, clicked: false });
    advance();
  };

  const handleCta = async () => {
    mutate({ id: current.id, clicked: true });
    advance();
    if (current.cta_path) {
      router.push(current.cta_path as Href);
    } else if (current.cta_url) {
      await Linking.openURL(current.cta_url).catch(() => undefined);
    }
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={next}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {current.image_url ? (
            <Image source={{ uri: current.image_url }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.iconHeader, { backgroundColor: `${kind.color}1a` }]}>
              <Megaphone size={36} color={kind.color} />
            </View>
          )}
          <Pressable style={styles.close} onPress={next} hitSlop={10} accessibilityLabel="Cerrar">
            <X size={18} color="#334155" />
          </Pressable>

          <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
            <View style={[styles.chip, { backgroundColor: kind.color }]}>
              <Text style={styles.chipText}>{kind.label}</Text>
            </View>
            <Text style={styles.title}>{current.title}</Text>
            <Text style={styles.body}>{current.body}</Text>
          </ScrollView>

          <View style={styles.footer}>
            {current.cta_label ? (
              <TouchableOpacity activeOpacity={0.8} onPress={handleCta} accessibilityRole="button">
                <View style={styles.cta}>
                  <Text style={styles.ctaText}>{current.cta_label}</Text>
                </View>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity activeOpacity={0.6} onPress={next} accessibilityRole="button">
              <View style={styles.secondary}>
                <Text style={styles.secondaryText}>{isLast ? "Ahora no" : "Siguiente"}</Text>
              </View>
            </TouchableOpacity>
            {items.length > 1 && (
              <View style={styles.dots}>
                {items.map((a, i) => (
                  <View key={a.id} style={[styles.dot, i === index && styles.dotActive]} />
                ))}
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
