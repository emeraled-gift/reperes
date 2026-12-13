export interface SafetyItem {
  id: string;
  label: string;
}

export interface SafetySection {
  id: string;
  title: string;
  intro: string;
  items: SafetyItem[];
}

export interface SafetyStrings {
  saveHint: string;
  expiryLabel: string;
  expiryHelp: string;
  printPlan: string;
  erase: string;
  eraseTitle: string;
  eraseBody: string;
  eraseConfirm: string;
  eraseCancel: string;
  erased: string;
  storageError: string;
  savedStatus: string;
  notSavedStatus: string;
  emergency: string;
}
