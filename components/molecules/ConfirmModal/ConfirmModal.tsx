import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Heading } from "@/components/ui/heading";
import {
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@/components/ui/modal";
import { Text } from "@/components/ui/text";
import React from "react";
import { View } from "react-native";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  isLoading?: boolean;
  isConfirmDisabled?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  children?: React.ReactNode;
}

export const ConfirmModal = ({
  isOpen,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  danger = false,
  isLoading = false,
  isConfirmDisabled = false,
  onClose,
  onConfirm,
  children,
}: ConfirmModalProps) => (
  <Modal isOpen={isOpen} onClose={isLoading ? undefined : onClose} size="md">
    <ModalBackdrop />
    <ModalContent style={{ backgroundColor: "#fff", borderRadius: 16 }}>
      <ModalHeader>
        <Heading size="md" style={{ color: "#111827" }}>
          {title}
        </Heading>
      </ModalHeader>
      <ModalBody>
        {!!description && (
          <Text style={{ color: "#4b5563", fontSize: 14, marginBottom: children ? 12 : 0 }}>
            {description}
          </Text>
        )}
        {children}
      </ModalBody>
      <ModalFooter>
        <View style={{ flexDirection: "row", gap: 10, width: "100%" }}>
          <View style={{ flex: 1 }}>
            <AppButton
              label={cancelLabel}
              outline
              outlineBorderColor="#d1d5db"
              outlineTextColor="#374151"
              isDisabled={isLoading}
              onPress={onClose}
            />
          </View>
          <View style={{ flex: 1 }}>
            {danger ? (
              <DangerButton label={confirmLabel} isLoading={isLoading} isDisabled={isConfirmDisabled} onPress={onConfirm} />
            ) : (
              <AppButton
                label={confirmLabel}
                variant="black"
                isLoading={isLoading}
                isDisabled={isConfirmDisabled}
                onPress={onConfirm}
              />
            )}
          </View>
        </View>
      </ModalFooter>
    </ModalContent>
  </Modal>
);

const DangerButton = ({
  label,
  isLoading,
  isDisabled,
  onPress,
}: {
  label: string;
  isLoading: boolean;
  isDisabled: boolean;
  onPress: () => void;
}) => (
  <AppButton
    label={label}
    outline
    outlineBorderColor="#dc2626"
    outlineTextColor="#dc2626"
    isLoading={isLoading}
    isDisabled={isDisabled}
    onPress={onPress}
  />
);
