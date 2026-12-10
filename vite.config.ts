import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Configuração do Vite: apenas ativa o suporte ao React.
export default defineConfig({
  plugins: [react()],
});
