import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  container: {
    flexGrow: 1, // ✅ flexGrow en lugar de flex: 1
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 32, // ✅ padding vertical para que no quede pegado
  },
  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 28,
  },
  header: {
    marginBottom: 8,
  },
  title: {
    color: "#0f172a",
    fontWeight: "700",
  },
  subtitle: {
    color: "#64748b",
  },
  form: {
    marginTop: 20,
    width: "100%",
  },
  submitButton: {
    marginTop: 8,
    borderRadius: 10,
  },
  registerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  registerText: {
    textAlign: "center",
    color: "#64748b",
  },
  registerLink: {
    color: "#534AB7",
    fontWeight: "600",
    fontSize: 14,
  },
  errorText: {
    height: 18,
    fontSize: 12,
    color: "#ef4444",
    marginTop: 2,
  },
});
