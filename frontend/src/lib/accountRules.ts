export const PASSWORD_HINT = "6 caracteres o más, con una mayúscula, un número y uno de estos signos: @ $ ! % * ? &";

/** The rules of the API for a new password. */
export const newPasswordRules = {
  required: "Ingresá una contraseña.",
  maxLength: { value: 72, message: "La contraseña no puede tener más de 72 caracteres." },
  pattern: { value: /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/, message: `Usá ${PASSWORD_HINT}` },
};

export const nameRules = {
  required: "Ingresá tu nombre.",
  validate: (name: string) => name.trim() !== "" || "Ingresá tu nombre.",
  maxLength: { value: 50, message: "El nombre no puede tener más de 50 caracteres." },
};
