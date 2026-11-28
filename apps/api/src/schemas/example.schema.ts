/** Schema layer example: validate public path input without a new package. */
export function isValidExampleId(value: string): boolean {
  return /^[a-z0-9-]{1,40}$/.test(value);
}
