import type { ModalRequest } from "../components/ModalViews/modalTypes";

export type ChoiceType = Exclude<
  ModalRequest["type"],
  "species" | "baseStats" | "statIncrease"
>;

export type UnlockedChoice = {
  type: ChoiceType;
  title: string;
  level: number;
  selectionKey: string;
  fixedValue?: string;
};

export type ChoiceNode = UnlockedChoice & {
  children: ChoiceNode[];
};
