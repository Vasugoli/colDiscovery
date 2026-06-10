import { create } from "zustand";
import { persist } from "zustand/middleware";
import { College } from "@/types";

interface CompareState {
  colleges: College[];
  addCollege: (college: College) => boolean;
  removeCollege: (id: string) => void;
  clearAll: () => void;
  isComparing: (id: string) => boolean;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      colleges: [],
      addCollege: (college) => {
        const list = get().colleges;
        if (list.some((c) => c.id === college.id)) return false;
        if (list.length >= 3) return false;
        set({ colleges: [...list, college] });
        return true;
      },
      removeCollege: (id) => {
        set({ colleges: get().colleges.filter((c) => c.id !== id) });
      },
      clearAll: () => set({ colleges: [] }),
      isComparing: (id) => get().colleges.some((c) => c.id === id),
    }),
    {
      name: "college-compare-store",
    }
  )
);
