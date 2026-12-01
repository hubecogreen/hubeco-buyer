// API validation errors come back as an array of { property, message }; a toast can only show text
// (passing the array to toast.error crashed the page into the "Something went wrong" screen)
export const apiErrorText = (message: any, fallback = "Something went wrong"): string =>
  typeof message === "string"
    ? message
    : Array.isArray(message)
      ? message.map((m: any) => (typeof m === "string" ? m : m?.message)).filter(Boolean).join(", ") || fallback
      : fallback;
