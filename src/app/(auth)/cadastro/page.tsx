import type { Metadata } from "next";

import { FormCadastro } from "./form-cadastro";

export const metadata: Metadata = { title: "Cadastro" };

export default function CadastroPage() {
  return <FormCadastro />;
}
