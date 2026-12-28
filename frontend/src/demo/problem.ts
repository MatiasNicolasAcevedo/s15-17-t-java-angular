/** An error of the simulated API: any rule can throw it. */
export class Problem extends Error {
  readonly status: number;
  readonly errors?: Record<string, string>;

  constructor(status: number, detail: string, errors?: Record<string, string>) {
    super(detail);
    this.name = "Problem";
    this.status = status;
    this.errors = errors;
  }
}

export const invalid = (errors: Record<string, string>) => new Problem(400, "Revisá los datos ingresados.", errors);

/** Each field with its rules in order: what must not happen, and what to say if it does. Keeps the first of each. */
export function check(fields: Record<string, [broken: boolean, message: string][]>) {
  const errors: Record<string, string> = {};
  for (const [field, rules] of Object.entries(fields)) {
    const broken = rules.find(([isBroken]) => isBroken);
    if (broken) errors[field] = broken[1];
  }
  if (Object.keys(errors).length) throw invalid(errors);
}
