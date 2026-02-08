import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/services/api";
import { useAuth } from "@/hooks/useAuth";
import type { FeedbackCreatePayload, FeedbackItem } from "@/types";

interface FeedbackListResponse {
  items: FeedbackItem[];
  count: number;
}

export function useSubmitFeedback() {
  return useMutation({
    mutationFn: (payload: FeedbackCreatePayload) =>
      apiFetch<FeedbackItem>("/api/feedback", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  });
}

export function useFeedbackList() {
  const { idToken } = useAuth();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["feedback"],
    queryFn: () =>
      apiFetch<FeedbackListResponse>("/api/feedback", {}, idToken),
    enabled: !!idToken,
    select: (data) => data.items,
    meta: { queryClient },
  });
}
