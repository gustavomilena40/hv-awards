import { json, lerEstado } from "../../lib/servidor.js";

export async function onRequestGet({ env }) {
  return json(await lerEstado(env.DB));
}
