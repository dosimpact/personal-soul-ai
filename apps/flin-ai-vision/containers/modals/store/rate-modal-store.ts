import { create } from "zustand";

type DialogProps = { title: string; onSubmitRating: (rating: number) => void };

type State = {
  isOpen: boolean;
  dialogProps: DialogProps;
};

type Action = {
  setIsOpen: (props: DialogProps) => void;
  setClose: () => void;
};

const useRateModalStore = create<State & Action>((set) => ({
  isOpen: false,
  dialogProps: { title: "", onSubmitRating: () => {} },
  setIsOpen: (props: DialogProps) => {
    set({ isOpen: true, dialogProps: props });
  },
  setClose: () => {
    set({
      isOpen: false,
      dialogProps: { title: "", onSubmitRating: () => {} },
    });
  },
}));

export { useRateModalStore };
