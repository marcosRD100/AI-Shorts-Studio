export const isPublicWeb = import.meta.env.VITE_PUBLIC_WEB === "true";

export async function localApiFetch(path, options) {
  if (isPublicWeb) {
    throw new Error("Esta versión pública funciona sin servidor privado. Para usar ComfyUI, Piper y el renderizador HyperFrames, ejecuta el proyecto completo en tu propio equipo o conecta un backend seguro.");
  }
  return fetch("http://127.0.0.1:4174" + path, options);
}
