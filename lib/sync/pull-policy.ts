export function mayPull(force: boolean, cloudAccessAllowed: boolean): boolean {
  return force || cloudAccessAllowed;
}
