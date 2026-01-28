import { create } from "zustand";

type State = {
  isOpen: boolean;
};

type Action = {
  setIsOpen: (isOpen: boolean) => void;
};

const useAuthModalStore = create<State & Action>((set) => ({
  isOpen: false,
  setIsOpen: (isOpen) => set({ isOpen }),
}));

export { useAuthModalStore };
