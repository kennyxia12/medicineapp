// Matches the Interaction type returned by the backend's /interactions routes.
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
