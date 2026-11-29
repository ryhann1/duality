export type GameFormValues = {
  title: string;
  description: string;
  categoryId: string;
  status: string;
  itchUrl: string;
};

export type FormState = { error?: string; values?: GameFormValues };
export type CategoryResult = { error?: string };
