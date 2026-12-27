import { SocketName } from "@/src/types/socket/socket.types";

export const SOCKET_ENDPOINT = {
  kitchen: "payment-client-service/api/ws/kitchen",
} satisfies Record<SocketName, string>;
