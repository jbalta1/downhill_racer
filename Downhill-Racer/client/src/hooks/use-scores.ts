import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertScore, type Score } from "@shared/routes";

export function useScores() {
  return useQuery({
    queryKey: [api.scores.list.path],
    queryFn: async () => {
      const res = await fetch(api.scores.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch scores");
      // The API should return the scores sorted by highest first, but we will sort just in case
      const data = await res.json();
      try {
        const parsed = api.scores.list.responses[200].parse(data) as Score[];
        return parsed.sort((a, b) => b.score - a.score).slice(0, 10);
      } catch (e) {
        // Fallback if strict z.custom parsing fails on dates
        return (data as Score[]).sort((a, b) => b.score - a.score).slice(0, 10);
      }
    },
  });
}

export function useCreateScore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertScore) => {
      const res = await fetch(api.scores.create.path, {
        method: api.scores.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to submit score");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scores.list.path] });
    },
  });
}
