// Estilos de legenda para testar (campo "legenda_estilo" do roteiro.json): cada um é um pouco de CSS por cima da legenda padrão.
// "padrao" (ou vazio) não muda nada. A análise de sexta compara os estilos pela "variante.legenda".
export const ESTILOS_LEGENDA = ["padrao", "pop", "caixa", "quadrinho"];

export function cssLegenda(estilo, vert = true) {
  const t = vert ? 1 : 0.8;
  switch (estilo) {
    case "pop": // letra grande, contorno grosso preto, destaque amarelo forte
      return `.leg { font-size:${Math.round(78 * t)}px !important; -webkit-text-stroke:10px #000; paint-order:stroke fill; text-shadow:0 6px 0 #000 !important; }
  .leg .dest { color:#ffd21f !important; }`;
    case "caixa": // texto branco dentro de uma faixa escura arredondada
      return `.leg { background:rgba(0,0,0,.72); padding:14px 26px; border-radius:22px; font-size:${Math.round(58 * t)}px !important; left:${vert ? 120 : 360}px !important; right:${vert ? 120 : 360}px !important; }
  .leg .dest { color:#4df0a0 !important; }`;
    case "quadrinho": // amarelo com contorno preto, levemente inclinado, estilo história em quadrinhos
      return `.leg { color:#ffe14d !important; font-size:${Math.round(70 * t)}px !important; -webkit-text-stroke:8px #111; paint-order:stroke fill; transform:rotate(-2deg); text-shadow:6px 6px 0 #111 !important; }
  .leg .dest { color:#ffffff !important; }`;
    default:
      return "";
  }
}
