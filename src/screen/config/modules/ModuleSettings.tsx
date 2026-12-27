import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Banner } from "@/components/atom/Banner/Banner";
import { EmptyHint } from "@/components/atom/EmptyHint/EmptyHint";
import { Card, CardHeader, PageScroll } from "@/components/atom/PageLayout/PageLayout";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useTenantMenu } from "@/src/hooks/useTenantMenu/useTenantMenu";
import { MenuModule, TenantModuleSetting } from "@/src/types/workspace/workspace.types";
import { getIcon } from "@/src/utils/getIcon";
import { AlertTriangle, ArrowDown, ArrowUp, LayoutList, Pencil, Sparkles } from "lucide-react-native";
import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from "react-native";

type Draft = Record<number, TenantModuleSetting>;

const SOURCE_LABEL: Record<MenuModule["source"], string | null> = {
  plan: null,
  addon: "Add-on",
  parent: null,
};

export const ModuleSettingsScreen = () => {
  const { showToast } = useCustomToast();
  const { menu, settings, saveSettings } = useTenantMenu();

  const [draft, setDraft] = useState<Draft | null>(null);
  const [order, setOrder] = useState<number[] | null>(null);
  const [editingLabel, setEditingLabel] = useState<number | null>(null);

  const modules = useMemo(
    () =>
      [...(menu.data?.modules ?? [])].sort(
        (a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999),
      ),
    [menu.data?.modules],
  );

  const serverDraft = useMemo<Draft>(() => {
    const byId: Draft = {};
    (settings.data ?? []).forEach((s) => (byId[s.module_id] = s));
    const fill = (list: MenuModule[]) =>
      list.forEach((m) => {
        byId[m.id] ??= { module_id: m.id, is_visible: true, sort_order: m.sort_order, custom_label: null };
        if (m.children?.length) fill(m.children);
      });
    fill(modules);
    return byId;
  }, [settings.data, modules]);

  const current = draft ?? serverDraft;
  const currentOrder = order ?? modules.map((m) => m.id);
  const byId = useMemo(() => {
    const map: Record<number, MenuModule> = {};
    modules.forEach((m) => (map[m.id] = m));
    return map;
  }, [modules]);
  const isDirty = draft !== null || order !== null;

  const patch = (id: number, changes: Partial<TenantModuleSetting>) =>
    setDraft({ ...current, [id]: { ...current[id], module_id: id, ...changes } });

  const move = (index: number, delta: number) => {
    const next = [...currentOrder];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
  };

  const handleSave = () => {
    const payload: TenantModuleSetting[] = Object.values(current).map((s) => {
      const topIndex = currentOrder.indexOf(s.module_id);
      return {
        module_id: s.module_id,
        is_visible: s.is_visible,
        custom_label: s.custom_label?.trim() || null,
        sort_order: topIndex >= 0 ? topIndex + 1 : s.sort_order ?? null,
      };
    });
    saveSettings.mutate(payload, {
      onSuccess: () => {
        setDraft(null);
        setOrder(null);
        setEditingLabel(null);
        showToast({ message: "Menú actualizado.", type: "success" });
      },
      onError: (e) => showToast({ message: e.message, type: "error" }),
    });
  };

  const handleDiscard = () => {
    setDraft(null);
    setOrder(null);
    setEditingLabel(null);
  };

  if (menu.isLoading || settings.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (menu.isError || settings.isError) {
    const error = menu.error ?? settings.error;
    return (
      <PageScroll>
        <EmptyHint icon={AlertTriangle} label="No se pudo cargar el menú" description={error?.message}>
          <AppButton
            label="Reintentar"
            fullWidth={false}
            onPress={() => {
              menu.refetch();
              settings.refetch();
            }}
          />
        </EmptyHint>
      </PageScroll>
    );
  }

  const renderRow = (m: MenuModule, opts: { index?: number; isChild?: boolean }) => {
    const s = current[m.id];
    const visible = s?.is_visible ?? true;
    const Icon = getIcon(m.icon || "grid_2x2");
    const tag = SOURCE_LABEL[m.source];
    const isEditing = editingLabel === m.id;
    return (
      <View key={m.id} style={[styles.row, opts.isChild && styles.childRow, !visible && { opacity: 0.55 }]}>
        <View style={styles.icon}>
          <Icon size={16} color="#534AB7" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          {isEditing ? (
            <TextInput
              autoFocus
              value={s?.custom_label ?? ""}
              placeholder={m.label}
              placeholderTextColor="#9ca3af"
              onChangeText={(t) => patch(m.id, { custom_label: t })}
              onBlur={() => setEditingLabel(null)}
              onSubmitEditing={() => setEditingLabel(null)}
              style={styles.labelInput}
            />
          ) : (
            <View style={styles.titleRow}>
              <Text style={styles.name}>{s?.custom_label?.trim() || m.label}</Text>
              {tag && <Text style={styles.tag}>{tag}</Text>}
              {m.is_recommended && <Sparkles size={12} color="#534AB7" />}
            </View>
          )}
          {!!s?.custom_label?.trim() && !isEditing && (
            <Text style={styles.muted}>Original: {m.label}</Text>
          )}
        </View>

        <Pressable onPress={() => setEditingLabel(m.id)} hitSlop={6} style={styles.iconBtn} accessibilityLabel="Renombrar">
          <Pencil size={16} color="#6b7280" />
        </Pressable>
        {opts.index !== undefined && (
          <>
            <Pressable
              onPress={() => move(opts.index!, -1)}
              disabled={opts.index === 0}
              hitSlop={6}
              style={[styles.iconBtn, opts.index === 0 && { opacity: 0.3 }]}
              accessibilityLabel="Subir"
            >
              <ArrowUp size={16} color="#374151" />
            </Pressable>
            <Pressable
              onPress={() => move(opts.index!, 1)}
              disabled={opts.index === currentOrder.length - 1}
              hitSlop={6}
              style={[styles.iconBtn, opts.index === currentOrder.length - 1 && { opacity: 0.3 }]}
              accessibilityLabel="Bajar"
            >
              <ArrowDown size={16} color="#374151" />
            </Pressable>
          </>
        )}
        <Switch value={visible} onValueChange={(v) => patch(m.id, { is_visible: v })} size="sm" />
      </View>
    );
  };

  return (
    <PageScroll>
      <Card>
        <CardHeader
          title="Menú de módulos"
          subtitle="Elige qué módulos ve tu equipo en el menú lateral, su orden y su nombre."
        />
        {modules.length === 0 ? (
          <EmptyHint icon={LayoutList} label="Tu plan no incluye módulos todavía" />
        ) : (
          currentOrder.map((id, index) => {
            const m = byId[id];
            if (!m) return null;
            return (
              <View key={id}>
                {renderRow(m, { index })}
                {(m.children ?? []).map((c) => renderRow(c, { isChild: true }))}
              </View>
            );
          })
        )}
      </Card>

      {isDirty && (
        <Card style={{ gap: 10 }}>
          <Banner tone="info">Tienes cambios sin guardar.</Banner>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <AppButton
                label="Descartar"
                outline
                outlineBorderColor="#d1d5db"
                outlineTextColor="#374151"
                isDisabled={saveSettings.isPending}
                onPress={handleDiscard}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton label="Guardar cambios" isLoading={saveSettings.isPending} onPress={handleSave} />
            </View>
          </View>
        </Card>
      )}
    </PageScroll>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f5f5f5" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  childRow: { paddingLeft: 28 },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#eeedfe",
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  name: { fontSize: 14, fontWeight: "600", color: "#111827" },
  muted: { fontSize: 11, color: "#9ca3af" },
  tag: {
    fontSize: 10,
    fontWeight: "700",
    color: "#534AB7",
    backgroundColor: "#eeedfe",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  labelInput: {
    fontSize: 14,
    color: "#111827",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  iconBtn: { padding: 4 },
});
