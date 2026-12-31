const projectPage = /^\/projects\/[\da-fA-F]{8}(?:-[\da-fA-F]{4}){3}-[\da-fA-F]{12}\/(brief|requirements|architecture|tasks|generate|exports)$/;

export function workspaceDestination(path: string | null) {
  if (path && (path === "/projects/settings/connections" || projectPage.test(path))) return path;
  return "/projects";
}

export function signInLocation(path: string) {
  const destination = workspaceDestination(path);
  return destination === "/projects" ? "/sign-in" : `/sign-in?next=${encodeURIComponent(destination)}`;
}
