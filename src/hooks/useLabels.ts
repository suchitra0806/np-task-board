import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Label } from "../types";

export function useLabels(userId: string | null) {
  const [labels, setLabels] = useState<Label[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    const { data, error: fetchError } = await supabase
      .from("labels")
      .select("*")
      .order("created_at", { ascending: true });
    if (fetchError) setError(fetchError.message);
    else setLabels(data as Label[]);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createLabel = useCallback(
    async (name: string, color: string) => {
      if (!userId) return null;
      const { data, error: insertError } = await supabase
        .from("labels")
        .insert({ user_id: userId, name, color })
        .select()
        .single();
      if (insertError) {
        setError(insertError.message);
        return null;
      }
      setLabels((prev) => [...prev, data as Label]);
      return data as Label;
    },
    [userId],
  );

  const deleteLabel = useCallback(async (id: string) => {
    setLabels((prev) => prev.filter((l) => l.id !== id));
    const { error: deleteError } = await supabase.from("labels").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
  }, []);

  return { labels, error, createLabel, deleteLabel };
}
