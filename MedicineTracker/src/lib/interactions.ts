// Matches the backend's Interaction type.
export type Interaction = {
  drug: string;
  interactsWith: string;
  drugVia: string | null;
  interactsWithVia: string | null;
  foodOrSupplement: string[];
  listed: boolean;
  severity: string | null;
  mechanism: string | null;
  clinicalEffect: string | null;
  saferAlternative: string | null;
  clinicalManagement: string | null;
  reference: string | null;
};
