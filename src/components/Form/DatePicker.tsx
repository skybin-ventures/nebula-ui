'use client';

import { useContext, useLayoutEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import { format, startOfDay } from "date-fns";
import { enUS, type Locale } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { useController, useFormContext as useRHFFormContext, type FieldPath, type FieldValues } from "react-hook-form";
import type { FormControl } from "./formControl"
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";
import { Button } from "../../primitives/button";
import { Calendar } from "../../primitives/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover";
import { FormConfigContext, type FieldValidationRules, type FormConfig } from "./context";
import { FieldLayout } from "./FieldLayout";

function toStartOfDay(value: unknown): Date | undefined {
  if (!value || value === "") {
    return undefined;
  }

  const date = value instanceof Date ? value : new Date(value as string | number);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return startOfDay(date);
}

const datePickerVariants = cva("w-full justify-start text-left font-normal", {
  variants: {
    size: {
      sm: "h-8 text-xs",
      md: "h-10 text-sm",
      lg: "h-12 text-base",
    },
    variant: {
      default: "border-input",
      error: "border-destructive",
      success: "border-success",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "default",
  },
});

export interface DatePickerProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> extends VariantProps<typeof datePickerVariants> {
  name: TName;
  label?: string;
  helperText?: string;
  /** Tooltip copy for the label help icon (shown after the label). */
  help?: string;
  /** Optional icon override for the label help control; defaults to lucide Info. */
  helpIcon?: ReactNode;
  showError?: boolean;
  error?: string;
  fullWidth?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** Predicate or array of dates to disable. Disabled dates are unselectable. */
  disabledDate?: ((date: Date) => boolean) | Date[];
  className?: string;
  id?: string;
  control?: FormControl<TFieldValues>;
  required?: boolean | string;
  validate?: (value: unknown) => boolean | string | Promise<boolean | string>;
  /** date-fns locale for display formatting (default: enUS) */
  locale?: Locale;
  /** date-fns format string (default: "PPP") */
  formatString?: string;
}

export function DatePicker<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  name,
  label,
  helperText,
    help,
    helpIcon,
  showError = true,
  error: customError,
  size,
  variant,
  fullWidth = true,
  placeholder = "Pick a date",
  disabled,
  disabledDate,
  className,
  id: providedId,
  control: externalControl,
  required,
  validate,
  locale = enUS,
  formatString = "PPP",
}: DatePickerProps<TFieldValues, TName>) {
  const generatedId = useId();
  const inputId = providedId ?? generatedId;
  const [open, setOpen] = useState(false);
  const formConfigContext = useContext(FormConfigContext);
  const formConfig: FormConfig = formConfigContext ?? {};
  const rhfContext = useRHFFormContext<TFieldValues>();
  const control = externalControl ?? rhfContext?.control;

  const registerFieldValidation = formConfigContext?.registerFieldValidation;
  const unregisterFieldValidation = formConfigContext?.unregisterFieldValidation;

  useLayoutEffect(() => {
    if (registerFieldValidation) {
      const rules: FieldValidationRules = {};
      if (required !== undefined) rules.required = required;
      if (validate !== undefined) rules.validate = validate;

      registerFieldValidation({
        name: name as string,
        type: "date",
        rules,
      });

      return () => {
        unregisterFieldValidation?.(name as string);
      };
    }
  }, [
    registerFieldValidation,
    unregisterFieldValidation,
    name,
    required,
    validate,
  ]);

  const { field, fieldState } = useController<TFieldValues, TName>({
    name,
    control,
  });

  const selectedDate = toStartOfDay(field.value);
  const fieldError = fieldState.error?.message;
  const errorMessage = customError ?? fieldError;
  const hasError = !!errorMessage;
  const effectiveSize = size ?? formConfig.size ?? "md";
  const effectiveDisabled = disabled ?? formConfig.disabled;
  const effectiveVariant = hasError ? "error" : variant;

  return (
    <FieldLayout
      inputId={inputId}
      label={label}
      required={!!required}
      helperText={helperText}
      help={help}
      helpIcon={helpIcon}
      errorMessage={showError ? errorMessage : undefined}
      showError={showError}
      fullWidth={fullWidth}
      formConfig={formConfig}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={inputId}
            type="button"
            variant="ghost"
            disabled={effectiveDisabled}
            aria-invalid={hasError}
            aria-describedby={
              hasError
                ? `${inputId}-error`
                : helperText
                  ? `${inputId}-helper`
                  : undefined
            }
            className={cn(
              datePickerVariants({ size: effectiveSize, variant: effectiveVariant }),
              !selectedDate && "text-muted-foreground",
              className
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {selectedDate ? format(selectedDate, formatString, { locale }) : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={locale}
            selected={selectedDate}
            disabled={effectiveDisabled ? true : disabledDate}
            onSelect={(date) => {
              field.onChange(date ? startOfDay(date) : "");
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </FieldLayout>
  );
}

DatePicker.displayName = "DatePicker";
