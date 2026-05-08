import { isAxiosError } from "axios";

type ApiErrorPayload =
  | string
  | {
      message?: string;
      error?: string;
      details?: string;
      errors?: NestedErrors;
    };

type NestedErrors = string[] | Record<string, string | string[]>;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function extractErrors(errors?: NestedErrors) {
  if (Array.isArray(errors)) {
    return errors.filter(isNonEmptyString).join("\n");
  }

  if (errors && typeof errors === "object") {
    return Object.values(errors)
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter(isNonEmptyString)
      .join("\n");
  }

  return null;
}

export function getApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (isAxiosError(error)) {
    const payload = error.response?.data as ApiErrorPayload | undefined;

    if (isNonEmptyString(payload)) {
      return payload;
    }

    if (payload && typeof payload === "object") {
      if (isNonEmptyString(payload.message)) {
        return payload.message;
      }

      if (isNonEmptyString(payload.error)) {
        return payload.error;
      }

      if (isNonEmptyString(payload.details)) {
        return payload.details;
      }

      const nestedErrors = extractErrors(payload.errors);

      if (isNonEmptyString(nestedErrors)) {
        return nestedErrors;
      }
    }
  }

  if (error instanceof Error && isNonEmptyString(error.message)) {
    return error.message;
  }

  return fallbackMessage;
}
