import { useCallback, useState } from "react";
import { Alert } from "react-native";

import { getApiErrorMessage } from "../utils/apiErrorHandler";

export type CrudFieldErrors<TValues extends object> = Partial<
  Record<keyof TValues, string>
>;

type UseCrudCollectionOptions<TItem> = {
  loadItems: () => Promise<TItem[]>;
  loadErrorMessage: string;
  deleteItem?: (item: TItem) => Promise<void>;
  getItemId?: (item: TItem) => string;
  getDeleteLabel?: (item: TItem) => string;
  deleteConfirmTitle?: string;
  deleteSuccessMessage?: string;
  deleteErrorMessage?: string;
};

type UseCrudMutationOptions<TValues extends object, TResult> = {
  validate: (values: TValues) => CrudFieldErrors<TValues>;
  submit: (values: TValues) => Promise<TResult>;
  submitErrorMessage: string;
};

// Shared CRUD pattern for owner domains:
// - list fetch state
// - delete confirmation + loading
// - mutation validation/error handling
export function useCrudCollection<TItem>({
  loadItems,
  loadErrorMessage,
  deleteItem,
  getItemId,
  getDeleteLabel,
  deleteConfirmTitle = "Kaydi sil",
  deleteSuccessMessage = "Kayit silindi.",
  deleteErrorMessage = "Kayit silinemedi. Lutfen tekrar deneyin.",
}: UseCrudCollectionOptions<TItem>) {
  const [items, setItems] = useState<TItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await loadItems();
      setItems(data);
    } catch (loadError) {
      console.error("CRUD list load error:", loadError);
      setError(getApiErrorMessage(loadError, loadErrorMessage));
    } finally {
      setIsLoading(false);
    }
  }, [loadErrorMessage, loadItems]);

  const confirmDelete = useCallback(
    (item: TItem) => {
      if (!deleteItem || !getItemId) {
        return;
      }

      const itemId = getItemId(item);
      const label = getDeleteLabel?.(item) ?? "Bu kaydi";

      Alert.alert(
        deleteConfirmTitle,
        `${label} silmek istediginize emin misiniz?`,
        [
          { text: "Vazgec", style: "cancel" },
          {
            text: "Sil",
            style: "destructive",
            onPress: async () => {
              try {
                setDeletingId(itemId);
                setError(null);

                await deleteItem(item);
                await refresh();

                Alert.alert("Basarili", deleteSuccessMessage);
              } catch (deleteError) {
                console.error("CRUD delete error:", deleteError);
                Alert.alert(
                  "Islem basarisiz",
                  getApiErrorMessage(deleteError, deleteErrorMessage)
                );
              } finally {
                setDeletingId(null);
              }
            },
          },
        ]
      );
    },
    [
      deleteConfirmTitle,
      deleteErrorMessage,
      deleteItem,
      deleteSuccessMessage,
      getDeleteLabel,
      getItemId,
      refresh,
    ]
  );

  return {
    items,
    isLoading,
    error,
    deletingId,
    refresh,
    confirmDelete,
    setItems,
    setError,
  };
}

export function useCrudMutation<TValues extends object, TResult>({
  validate,
  submit,
  submitErrorMessage,
}: UseCrudMutationOptions<TValues, TResult>) {
  const [errors, setErrors] = useState<CrudFieldErrors<TValues>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearSubmitError = useCallback(() => {
    setSubmitError(null);
  }, []);

  const clearFieldError = useCallback((field: keyof TValues) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }, []);

  const submitForm = useCallback(
    async (values: TValues) => {
      const nextErrors = validate(values);
      setErrors(nextErrors);

      if (Object.keys(nextErrors).length > 0) {
        return null;
      }

      try {
        setIsSubmitting(true);
        setSubmitError(null);

        return await submit(values);
      } catch (submitFailure) {
        console.error("CRUD submit error:", submitFailure);
        setSubmitError(
          getApiErrorMessage(submitFailure, submitErrorMessage)
        );
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [submit, submitErrorMessage, validate]
  );

  return {
    errors,
    submitError,
    isSubmitting,
    submitForm,
    clearFieldError,
    clearSubmitError,
    setErrors,
  };
}
