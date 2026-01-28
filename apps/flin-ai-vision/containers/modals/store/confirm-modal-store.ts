import { create } from "zustand";

type DialogProps = {
  mainTitle: React.ReactNode;
  subTitle: React.ReactNode;
  onOk: () => void;
  onOkText: string;
  onCancel: () => void;
  onCancelText: string;
};

type State = {
  isOpen: boolean;
  dialogProps: DialogProps;
};

type Action = {
  setIsOpen: (props: DialogProps) => void;
  setClose: () => void;
};

const useConfirmModalStore = create<State & Action>((set) => ({
  isOpen: false,
  dialogProps: {
    mainTitle: "",
    subTitle: "",
    onOk: () => {},
    onOkText: "",
    onCancel: () => {},
    onCancelText: "",
  },
  setIsOpen: (props: DialogProps) => {
    set({ isOpen: true, dialogProps: props });
  },
  setClose: () => {
    set({
      isOpen: false,
      dialogProps: {
        mainTitle: "",
        subTitle: "",
        onOk: () => {},
        onOkText: "",
        onCancel: () => {},
        onCancelText: "",
      },
    });
  },
}));

export { useConfirmModalStore };
