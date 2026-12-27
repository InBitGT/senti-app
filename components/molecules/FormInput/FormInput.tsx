import { AppInput } from "@/components/atom/AppInput/AppInput";
import React from "react";
import {
  Control,
  Controller,
  FieldValues,
  Path,
  RegisterOptions,
} from "react-hook-form";

type AppInputProps = React.ComponentProps<typeof AppInput>;

interface FormInputProps<T extends FieldValues>
  extends Omit<AppInputProps, "value" | "onChangeText" | "onBlur" | "errorMessage"> {
  control: Control<T>;
  name: Path<T>;
  rules?: Omit<RegisterOptions<T, Path<T>>, "valueAsNumber" | "valueAsDate" | "setValueAs" | "disabled">;
}

export function FormInput<T extends FieldValues>({
  control,
  name,
  rules,
  ...inputProps
}: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <AppInput
          {...inputProps}
          value={value ?? ""}
          onChangeText={onChange}
          onBlur={onBlur}
          errorMessage={error?.message}
        />
      )}
    />
  );
}
