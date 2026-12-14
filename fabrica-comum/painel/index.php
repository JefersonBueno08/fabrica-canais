<?php
require __DIR__ . '/config.php';
date_default_timezone_set('America/Sao_Paulo');
session_start();
// senha do estúdio: o dono cria no primeiro acesso (fica só o hash em data/senha.hash)
$arqSenha = __DIR__ . '/data/senha.hash';
if (!is_dir(__DIR__ . '/data')) mkdir(__DIR__ . '/data', 0755, true);
$temSenha = is_file($arqSenha);
if (isset($_POST['senha'])) {
  if (!$temSenha && strlen($_POST['senha']) >= 6) { file_put_contents($arqSenha, password_hash($_POST['senha'], PASSWORD_DEFAULT)); $_SESSION['dono'] = 1; header('Location: ./'); exit; }
  if ($temSenha && password_verify($_POST['senha'], trim(file_get_contents($arqSenha)))) { $_SESSION['dono'] = 1; header('Location: ./'); exit; }
  $erro = $temSenha ? 'Senha errada.' : 'Use pelo menos 6 caracteres.';
}
if (isset($_GET['sair'])) { session_destroy(); header('Location: ./'); exit; }
$dono = !empty($_SESSION['dono']);
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$n = fn($x) => number_format((float)$x, 0, ',', '.');
$pct = fn($a, $b) => $b > 0 ? number_format(100 * $a / $b, 1, ',', '.') . '%' : '–';
$estado = is_file(__DIR__ . '/data/estado.json') ? json_decode(file_get_contents(__DIR__ . '/data/estado.json'), true) : null;
// dois canais no mesmo painel: ?canal=lendas (padrão) ou ?canal=nico
$CANAIS = [
  'lendas' => ['nome' => 'Lendas do Brasil', 'h1' => 'LENDAS <em>DO BRASIL</em>', 'yt' => 'https://www.youtube.com/@lendasdobrasilanoite', 'tt' => 'https://www.tiktok.com/@lendas.do.brasill', 'tag' => 'LENDAS', 'cor' => '#e0392b', 'horario' => 'Meta: 4 vídeos por dia, todos os dias (8h, 12h, 18h novela com votação, 20h). Seg, qua e sex às 20h: maratona deitada no YouTube', 'tema' => 'formato'],
  'nico' => ['nome' => 'Grana com Nico', 'h1' => 'GRANA <em>COM NICO</em>', 'yt' => 'https://www.youtube.com/@GranacomNico', 'tt' => 'https://www.tiktok.com/@grana.com.nico', 'tag' => 'NICO', 'cor' => '#f5c518', 'horario' => 'Meta: 4 vídeos por dia, todos os dias (8h, 12h, 18h novela com votação, 20h). Seg, qua e sex às 20h: maratona deitada no YouTube', 'tema' => 'formato'],
];
$cn = isset($CANAIS[$_GET['canal'] ?? '']) ? $_GET['canal'] : 'lendas';
$C = $CANAIS[$cn];
$base = $cn === 'nico' ? ($estado['nico'] ?? []) : ($estado ?? []);
$dias = $base['dias'] ?? [];
$M = $base['metricas'] ?? [];
$MAR = $base['maratona'] ?? [];
$REL = $base['relatorio'] ?? null;
$RAD = $base['radar'] ?? null;
$mapaTema = []; foreach ($dias as $d) if (!empty($d['pasta'])) $mapaTema[$d['pasta']] = $d['lenda'] ?? '';
$todasRefs = $dono && is_file(__DIR__ . '/data/referencias.json') ? (json_decode(file_get_contents(__DIR__ . '/data/referencias.json'), true) ?: []) : [];
// cada referência leva [LENDAS] ou [NICO] no começo da nota; sem marca = Lendas (as antigas)
$refs = array_values(array_filter($todasRefs, fn($r) => $cn === 'nico' ? str_starts_with($r['nota'] ?? '', '[NICO]') : !str_starts_with($r['nota'] ?? '', '[NICO]')));
$conta = fn($s) => count(array_filter($dias, fn($d) => ($d['situacao'] ?? '') === $s));
$cor = ['agendado' => '#b48cff', 'publicado' => 'var(--ok)', 'pronto' => 'var(--fila)', 'em produção' => 'var(--prod)', 'na fila de produção' => 'var(--fila)', 'segurado de propósito' => 'var(--prod)', 'não saiu (continua privado)' => 'var(--brasa)', 'atrasado (sem vídeo)' => 'var(--brasa)', 'erro ao publicar' => 'var(--brasa)'];
$br = fn($d) => implode('/', array_reverse(explode('-', (string)$d)));

// ---------- números ----------
$yt = $M['youtube'] ?? []; $canal = $yt['canal'] ?? [];
$shorts = $yt['shorts'] ?? []; $longos = $yt['longos'] ?? [];
$tt = $M['tiktok'] ?? [];
// TikTok: só os vídeos públicos do canal novo (os antigos da conta ficam fora)
$ttv = array_values(array_filter($tt['videos'] ?? [], fn($v) => ($v['privacidade'] ?? '') === 'Todos'));
$soma = fn($l, $k) => array_sum(array_map(fn($v) => (float)($v[$k] ?? 0), $l));
// série nova x formato antigo: é a comparação que interessa agora
$novela = []; foreach ($dias as $d) if (!empty($d['novela']) && !empty($d['links']['youtube'])) $novela[basename($d['links']['youtube'])] = 1;
$ig = $M['instagram'] ?? []; $igv = $ig['videos'] ?? [];
$lendaDe = fn($v) => (isset($novela[$v['id'] ?? '']) ? 'Série nova' : 'Formato antigo') . (($v['duracao_s'] ?? 0) > 180 ? ' · deitado' : ' · Short');
$plat = [
  'Shorts' => ['views' => $soma($shorts, 'views'), 'eng' => $soma($shorts, 'likes') + $soma($shorts, 'comentarios'), 'videos' => count($shorts), 'insc' => $soma($shorts, 'inscritos_ganhos')],
  'Longos 16:9' => ['views' => $soma($longos, 'views'), 'eng' => $soma($longos, 'likes') + $soma($longos, 'comentarios'), 'videos' => count($longos), 'insc' => $soma($longos, 'inscritos_ganhos')],
  'TikTok' => ['views' => $soma($ttv, 'views'), 'eng' => $soma($ttv, 'likes') + $soma($ttv, 'comentarios'), 'videos' => count($ttv), 'insc' => null],
  'Instagram' => ['views' => $soma($igv, 'views'), 'eng' => $soma($igv, 'likes') + $soma($igv, 'comentarios'), 'videos' => count($igv), 'insc' => null],
];
$totViews = array_sum(array_column($plat, 'views'));
$porLenda = [];
foreach ([$shorts, $longos] as $l) foreach ($l as $v) {
  $k = $lendaDe($v); $porLenda[$k] ??= ['views' => 0, 'videos' => 0, 'eng' => 0];
  $porLenda[$k]['views'] += $v['views'] ?? 0; $porLenda[$k]['videos']++; $porLenda[$k]['eng'] += ($v['likes'] ?? 0) + ($v['comentarios'] ?? 0);
}
uasort($porLenda, fn($a, $b) => ($b['views'] / max(1, $b['videos'])) <=> ($a['views'] / max(1, $a['videos'])));
$todos = array_merge(array_map(fn($v) => $v + ['plat' => 'Shorts'], $shorts), array_map(fn($v) => $v + ['plat' => 'Longo'], $longos), array_map(fn($v) => $v + ['plat' => 'TikTok'], $ttv), array_map(fn($v) => $v + ['plat' => 'Instagram'], $igv));
usort($todos, fn($a, $b) => ($b['views'] ?? 0) <=> ($a['views'] ?? 0));
$top = $todos[0] ?? null;
// veredito: views de cada vídeo contra o vídeo do meio do mesmo tipo (só entre 2 e 21 dias no ar, pra comparar justo)
$bom = $ruim = $fraco = [];
foreach ([['Short', $shorts], ['Deitado', $longos]] as [$tp, $l]) {
  $l = array_values(array_filter($l, fn($v) => ($i = time() - strtotime($v['publicado'] ?? 'now')) > 2 * 86400 && $i < 21 * 86400));
  if (count($l) < 4) continue;
  $vs = array_column($l, 'views'); sort($vs); $meio = max(1, $vs[intdiv(count($vs), 2)]);
  if ($meio < 50) { $fraco[] = [$tp, count($l), array_sum($vs)]; continue; } // views de menos: comparar um com o outro enganaria
  foreach ($l as $v) { $v += ['tp' => $tp, 'x' => $v['views'] / $meio]; if ($v['x'] >= 1.5) $bom[] = $v; elseif ($v['x'] <= .5) $ruim[] = $v; }
}
usort($bom, fn($a, $b) => $b['x'] <=> $a['x']); usort($ruim, fn($a, $b) => $a['x'] <=> $b['x']);
$veredito = function ($l) use ($h, $n) { if (!$l) return '<div class="vazio">Ainda sem vídeos suficientes pra comparar.</div>'; $o = ''; foreach (array_slice($l, 0, 5) as $v) $o .= '<div class="ep"><span class="nn" style="width:64px">' . number_format($v['x'], 1, ',', '.') . '×</span><span><a href="https://youtu.be/' . rawurlencode($v['id']) . '" target="_blank" rel="noopener" style="color:var(--texto)">' . $h($v['titulo']) . '</a><br><span class="ap">' . $v['tp'] . ' · ' . $n($v['views']) . ' views' . (isset($v['retencao_pct']) ? ' · assistem ' . number_format(min(100, $v['retencao_pct']), 0) . '%' : '') . '</span></span></div>'; return $o; };
// uma etiqueta por rede em cada publicação
$selo = function ($d, $rede) use ($h) {
  if ($rede === 'youtube') { $s = $d['situacao'] ?? '?'; $c = ['publicado' => 'var(--ok)', 'agendado' => '#b48cff'][$s] ?? (preg_match('/erro|não saiu/', $s) ? 'var(--brasa)' : 'var(--prod)'); $l = $d['links']['youtube'] ?? null; }
  elseif (empty($d['novela'])) return '<span class="ap">só YouTube</span>';
  elseif (($d['tipo'] ?? '') === 'longo') return '<span class="ap">só o Short vai</span>';
  else { $r = $d['redes'][$rede] ?? null; $s = ['PUBLICADO' => 'publicado', 'AGENDADO' => 'agendado', 'NAO_VAI' => 'não vai (limite de 4 por dia)', 'RASCUNHO' => 'rascunho: toque em Postar', 'PUBLICANDO' => 'conferir no app', 'ERRO' => 'erro'][$r['status'] ?? ''] ?? 'ainda não enviado'; $c = ['publicado' => 'var(--ok)', 'erro' => 'var(--brasa)', 'ainda não enviado' => 'var(--apagado)'][$s] ?? 'var(--prod)'; if ($s === 'erro') $s .= ': ' . mb_strimwidth($r['erro'] ?? '', 0, 60, '…'); $l = $r['link'] ?? null; }
  $x = '<span class="pilula" style="color:' . $c . '">' . $h($s) . '</span>';
  return $l && str_starts_with($l, 'https://') ? '<a href="' . $h($l) . '" target="_blank" rel="noopener" style="text-decoration:none">' . $x . '</a>' : $x;
};

// metas de monetização (regras públicas das plataformas, conferir sempre no app)
$inscritos = (int)($canal['inscritos'] ?? 0);
$horasLongo = round($soma($longos, 'minutos_assistidos') / 60);
$metas = [
  ['YouTube · 500 inscritos (1º nível do Programa de Parcerias)', $inscritos, 500],
  ['YouTube · 1.000 inscritos (monetização completa)', $inscritos, 1000],
  ['YouTube · 4.000 horas assistidas nos longos (12 meses)', $horasLongo, 4000],
  ['Instagram · primeiros 1.000 seguidores', (int)($ig['seguidores'] ?? 0), 1000],
  ['YouTube · 10 milhões de views em Shorts (90 dias)', (int)$plat['Shorts']['views'], 10000000],
  ['TikTok · 10 mil seguidores (Programa de Recompensas)', (int)($tt['seguidores'] ?? 0), 10000],
];
$barra = fn($a, $b) => '<div class="barra" role="img" aria-label="' . $pct($a, $b) . '"><i style="width:' . min(100, $b ? 100 * $a / $b : 0) . '%"></i></div>';

// gráfico de barras simples (SVG)
function grafico_barras($itens, $cor = 'var(--brasa)') {
  if (!$itens) return '<div class="vazio">Sem dados ainda.</div>';
  $max = max(1, max(array_column($itens, 1))); $w = 560; $lh = 34; $hh = count($itens) * $lh;
  $s = "<svg viewBox='0 0 $w $hh' class='graf' role='img'>";
  foreach (array_values($itens) as $i => [$rot, $v]) {
    $y = $i * $lh; $bw = max(2, ($w - 300) * $v / $max);
    $s .= "<text x='0' y='" . ($y + 19) . "' class='gr'>" . htmlspecialchars(mb_strimwidth($rot, 0, 34, '…')) . "</text>";
    $s .= "<rect x='240' y='" . ($y + 6) . "' width='$bw' height='18' rx='3' fill='$cor'/>";
    $s .= "<text x='" . (248 + $bw) . "' y='" . ($y + 20) . "' class='gv'>" . number_format($v, 0, ',', '.') . "</text>";
  }
  return $s . '</svg>';
}
function tabela($l, $h, $n, $comRet = true) {
  if (!$l) return '<div class="vazio">Nenhum vídeo ainda.</div>';
  $o = '<div class="rolar"><table><thead><tr><th>Vídeo</th><th>Views</th><th>Curtidas</th><th>Coment.</th><th>Engaj.</th>' . ($comRet ? '<th>Retenção</th><th>Inscritos</th>' : '') . '</tr></thead><tbody>';
  foreach ($l as $v) {
    $eng = ($v['views'] ?? 0) ? number_format(100 * (($v['likes'] ?? 0) + ($v['comentarios'] ?? 0)) / $v['views'], 1, ',', '.') . '%' : '–';
    $link = !empty($v['link']) && str_starts_with($v['link'], 'https://') ? $v['link'] : (!empty($v['id']) ? "https://youtu.be/" . rawurlencode($v['id']) : null);
    $o .= '<tr><td class="tv">' . ($link ? '<a href="' . $h($link) . '" target="_blank" rel="noopener">' . $h($v['titulo'] ?? '') . '</a>' : $h($v['titulo'] ?? '')) . '</td><td>' . $n($v['views'] ?? 0) . '</td><td>' . $n($v['likes'] ?? 0) . '</td><td>' . $n($v['comentarios'] ?? 0) . '</td><td>' . $eng . '</td>';
    if ($comRet) $o .= '<td>' . (isset($v['retencao_pct']) ? number_format($v['retencao_pct'], 0) . '%' : '<span class="ap">em 1–2 dias</span>') . '</td><td>' . (isset($v['inscritos_ganhos']) ? '+' . (int)$v['inscritos_ganhos'] : '–') . '</td>';
    $o .= '</tr>';
  }
  return $o . '</tbody></table></div>';
}
function funil($etapas, $h, $n) {
  $max = max(1, $etapas[0][1] ?? 1); $o = '<div class="funil">';
  foreach ($etapas as $i => [$rot, $v, $nota]) {
    $w = max(18, 100 * ($v ?? 0) / $max);
    $taxa = $i > 0 && ($etapas[$i - 1][1] ?? 0) > 0 && $v !== null ? number_format(100 * $v / $etapas[$i - 1][1], 1, ',', '.') . '% da etapa anterior' : '';
    $o .= '<div class="et"><div class="eb" style="width:' . $w . '%"><b>' . ($v === null ? '–' : $n($v)) . '</b> ' . $h($rot) . '</div><span class="ap">' . $h($taxa ?: $nota) . '</span></div>';
  }
  return $o . '</div>';
}
$serieDia = $yt['diario'] ?? [];
?><!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Estúdio dos canais</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono&display=swap">
<style>
:root{--noite:#0b1020;--painel:#131a2e;--linha:#26314f;--texto:#ece4c9;--apagado:#9aa3b8;--brasa:#e0392b;--lua:#ece4c9;--ok:#45d483;--fila:#4ea1ff;--prod:#f3a83b;
--ft:"Oswald","Arial Narrow",Impact,sans-serif;--fx:"Inter",system-ui,sans-serif;--fm:"JetBrains Mono",ui-monospace,monospace;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--noite);color:var(--texto);font:15px/1.5 var(--fx)}
.casca{max-width:1180px;margin:0 auto;padding:20px max(16px,env(safe-area-inset-right)) 60px max(16px,env(safe-area-inset-left))}
header{display:flex;gap:20px;align-items:center;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid var(--linha)}
.lua{width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff7e0,var(--lua) 55%,#c9c0a2);box-shadow:0 0 40px rgba(236,228,201,.35);flex:none}
h1{font:700 clamp(28px,5vw,44px)/1 var(--ft);letter-spacing:.02em;margin:0}h1 em{font-style:normal;color:var(--brasa)}
h2{font:500 18px var(--ft);letter-spacing:.06em;text-transform:uppercase;margin:30px 0 12px}h3{font:500 15px var(--ft);letter-spacing:.05em;text-transform:uppercase;margin:22px 0 8px;color:var(--apagado)}
.sub,.ap{color:var(--apagado)}.sub{margin:6px 0 0}.ap{font-size:12px}.plat{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.plat a{color:var(--texto);border:1px solid var(--linha);border-radius:8px;padding:6px 12px;text-decoration:none;font-size:13px}
nav.abas{display:flex;gap:6px;overflow-x:auto;margin:18px 0 4px;padding-bottom:4px;scrollbar-width:thin}
nav.abas button{width:auto;margin:0;background:var(--painel);border:1px solid var(--linha);color:var(--texto);font:500 14px var(--ft);letter-spacing:.05em;text-transform:uppercase;padding:9px 14px;white-space:nowrap}
nav.abas button[aria-selected=true]{background:var(--brasa);border-color:var(--brasa);color:var(--sobre,#fff)}
.aba{display:none}.aba.on{display:block}
.numeros{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:16px}
.num{background:var(--painel);border:1px solid var(--linha);border-radius:10px;padding:12px 14px;min-width:0}.num b{display:block;font:700 28px var(--ft)}.num span{color:var(--apagado);font-size:13px}
.cartao{background:var(--painel);border:1px solid var(--linha);border-radius:12px;padding:16px;margin-top:12px;min-width:0}
.duas{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}
.grade{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:28px;align-items:start}@media(max-width:900px){.grade{grid-template-columns:minmax(0,1fr)}}
.cal{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.dia{background:var(--painel);border:1px solid var(--linha);border-radius:10px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.dia img,.sem{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#05070d}.sem{display:grid;place-items:center;color:var(--apagado);font:12px var(--fm)}
.info{padding:10px 12px;display:flex;flex-direction:column;gap:4px;flex:1}.quando{font:12px var(--fm);color:var(--apagado)}.gancho{font-size:13px;color:var(--apagado)}
.pilula{font-size:12px;font-weight:600;border:1px solid currentColor;border-radius:99px;padding:2px 9px;width:fit-content}
.links{display:flex;gap:10px;font-size:13px;margin-top:auto;padding-top:6px;flex-wrap:wrap}.links a,td a{color:var(--fila)}
.lado{background:var(--painel);border:1px solid var(--linha);border-radius:12px;padding:18px;position:sticky;top:12px}.lado h2{margin-top:0}
label{display:block;font-size:13px;color:var(--apagado);margin:12px 0 4px}
input,select,textarea{width:100%;background:var(--noite);color:var(--texto);border:1px solid var(--linha);border-radius:8px;padding:10px;font:inherit}textarea{min-height:90px}
input:focus,select:focus,textarea:focus,button:focus-visible{outline:2px solid var(--brasa);outline-offset:1px}
button{background:var(--brasa);color:var(--sobre,#fff);border:0;border-radius:8px;padding:11px 16px;font:600 15px var(--fx);cursor:pointer;width:100%;margin-top:14px}button:disabled{opacity:.5}
.aviso{font-size:13px;margin-top:10px;min-height:20px}.refs{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.ref{border:1px solid var(--linha);border-radius:8px;padding:10px;font-size:13px;overflow-wrap:anywhere}.ref .t{color:var(--apagado);font:11px var(--fm)}.ref a{color:var(--fila)}
.vazio{color:var(--apagado);border:1px dashed var(--linha);border-radius:10px;padding:16px}
.rolar{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}th,td{padding:8px 10px;border-bottom:1px solid var(--linha);text-align:right;white-space:nowrap}th{color:var(--apagado);font-weight:500;font-size:12px}
td.tv,th:first-child{text-align:left;white-space:normal;min-width:220px}
.graf{width:100%;height:auto}.gr{fill:var(--texto);font:16px var(--fx)}.gv{fill:var(--apagado);font:15px var(--fm)}
.funil{display:flex;flex-direction:column;gap:8px}.et{display:flex;flex-direction:column;gap:2px}.eb{background:linear-gradient(90deg,var(--brasa),#8a1f16);border-radius:6px;padding:8px 12px;white-space:nowrap;font-size:14px}.eb b{font:700 18px var(--ft)}
.barra{height:10px;background:var(--noite);border:1px solid var(--linha);border-radius:99px;overflow:hidden;margin:6px 0 2px}.barra i{display:block;height:100%;background:var(--ok)}
.meta{padding:10px 0;border-bottom:1px solid var(--linha)}.meta:last-child{border:0}.meta .l{display:flex;justify-content:space-between;gap:10px;font-size:14px;flex-wrap:wrap}
ul.dicas{margin:0;padding-left:20px}ul.dicas li{margin:6px 0}
.ep{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--linha);font-size:14px}.ep:last-child{border:0}.ep .nn{font:700 20px var(--ft);color:var(--brasa);width:34px;flex:none}
.trava{text-align:center;padding:40px 16px}
.canais{display:flex;gap:6px;margin-top:12px;flex-wrap:wrap}.canais a{padding:8px 14px;border-radius:99px;border:1px solid var(--linha);color:var(--texto);text-decoration:none;font:500 14px var(--ft);letter-spacing:.05em;text-transform:uppercase}.canais a.on{background:var(--brasa);border-color:var(--brasa);color:#0b1020}
.votos{display:flex;gap:8px;flex-wrap:wrap}.voto{width:auto;margin:0;background:var(--painel);border:1px solid var(--brasa);color:var(--texto)}
</style>
</head>
<body style="--brasa:<?= $C['cor'] ?>;--sobre:<?= $cn === 'nico' ? '#0b1020' : '#fff' ?>">
<div class="casca">
<header>
  <div class="lua" aria-hidden="true"></div>
  <div style="flex:1;min-width:0">
    <h1><?= $C['h1'] ?></h1>
    <p class="sub">Estúdio dos canais: números de cada plataforma, o funil de quem chega até virar inscrito, a análise da semana, o que vem aí e a caixa de ideias.</p>
    <?php if ($dono): ?><div class="canais" role="tablist" aria-label="Canal"><?php foreach ($CANAIS as $k => $c): ?><a href="?canal=<?= $k ?>" class="<?= $k === $cn ? 'on' : '' ?>"><?= $h($c['nome']) ?></a><?php endforeach; ?></div><?php endif; ?>
    <div class="plat">
      <a href="<?= $h($C['yt']) ?>" target="_blank" rel="noopener">YouTube</a>
      <a href="<?= $h($C['tt']) ?>" target="_blank" rel="noopener">TikTok</a>
      <a href="https://www.instagram.com/grana.com.nico/" target="_blank" rel="noopener">Instagram</a>
      <?php if ($dono): ?><a href="?sair=1">Sair</a><?php endif; ?>
    </div>
  </div>
</header>

<?php if (!$dono): ?>
  <div class="cartao trava" style="max-width:420px;margin:30px auto">
    <h2 style="margin-top:0">Entrar no estúdio</h2>
    <p class="sub"><?= $temSenha ? 'Os números do canal ficam só pra você.' : 'Primeiro acesso: crie a senha do estúdio (só você vai usar).' ?></p>
    <form method="post" style="text-align:left">
      <label for="senha"><?= $temSenha ? 'Senha do estúdio' : 'Crie uma senha (mínimo 6 caracteres)' ?></label>
      <input id="senha" name="senha" type="password" autocomplete="<?= $temSenha ? 'current-password' : 'new-password' ?>">
      <button type="submit"><?= $temSenha ? 'Entrar' : 'Criar senha e entrar' ?></button>
      <div class="aviso"><?= $h($erro ?? '') ?></div>
    </form>
  </div>
<?php else: ?>

<?php $SAU = $estado['saude'] ?? null; if ($SAU): $corS = ['ok' => '#45d483', 'atencao' => '#f3a83b', 'erro' => '#e0392b'][$SAU['status'] ?? 'ok'] ?? '#9aa3b8'; $txtS = ['ok' => 'Tudo certo', 'atencao' => 'Atenção', 'erro' => 'Problema'][$SAU['status'] ?? 'ok'] ?? '?'; ?>
<details class="cartao" style="border-color:<?= $corS ?>;margin:10px 0" <?= ($SAU['status'] ?? 'ok') !== 'ok' ? 'open' : '' ?>>
  <summary style="cursor:pointer;font-weight:700"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:<?= $corS ?>;margin-right:8px"></span>Saúde do sistema: <?= $h($txtS) ?> <small style="font-weight:400;color:var(--apagado)">· conferido <?= $h(isset($SAU['gerado']) ? date('d/m H:i', strtotime($SAU['gerado'])) : '') ?></small></summary>
  <ul class="dicas" style="margin-top:10px"><?php foreach (($SAU['itens'] ?? []) as $it): ?>
    <li><?= !empty($it['ok']) ? '✅' : (!empty($it['grave']) ? '🛑' : '⚠️') ?> <b><?= $h($it['nome'] ?? '') ?>:</b> <?= $h($it['detalhe'] ?? '') ?></li>
  <?php endforeach; ?></ul>
</details>
<?php endif; ?>

<nav class="abas" role="tablist">
  <?php foreach (['geral' => 'Visão geral', 'posts' => 'Publicações', 'longos' => 'YouTube deitado', 'shorts' => 'YouTube Shorts', 'tiktok' => 'TikTok', 'instagram' => 'Instagram', 'funil' => 'Funil', 'radar' => 'Radar viral', 'semana' => 'Análise da semana', 'calendario' => 'Criação e agenda', 'refs' => 'Ideias e referências'] as $id => $rot): ?>
    <button role="tab" data-aba="<?= $id ?>" aria-selected="false"><?= $rot ?></button>
  <?php endforeach; ?>
</nav>
<p class="ap">Números atualizados <?= !empty($M['atualizado']) ? 'em ' . $h(date('d/m H:i', strtotime($M['atualizado']))) : '(aguardando a 1ª coleta)' ?> · atualiza sozinho de hora em hora, sem precisar do seu PC.</p>

<!-- VISÃO GERAL -->
<section class="aba" id="aba-geral">
  <div class="numeros">
    <div class="num"><b><?= $n($inscritos) ?></b><span>inscritos no YouTube</span></div>
    <div class="num"><b><?= isset($ig['seguidores']) ? $n($ig['seguidores']) : '–' ?></b><span>seguidores no Instagram</span></div>
    <div class="num"><b><?= $n($totViews) ?></b><span>views somadas (YouTube e Instagram)</span></div>
    <div class="num"><b><?= $n($plat['Shorts']['eng'] + $plat['Longos 16:9']['eng'] + $plat['Instagram']['eng']) ?></b><span>curtidas + comentários</span></div>
    <div class="num"><b><?= $conta('publicado') ?></b><span>posts publicados</span></div>
    <div class="num"><b><?= $conta('agendado') ?></b><span>agendados</span></div>
  </div>
  <div class="duas">
    <div class="cartao"><h3 style="margin-top:0;color:var(--ok)">Dando certo</h3><?= $veredito($bom) ?></div>
    <div class="cartao"><h3 style="margin-top:0;color:#ff6b5e">Não está dando certo</h3><?php foreach ($fraco as [$tp, $q, $v]): ?><div class="ep"><span><b><?= $tp === 'Deitado' ? 'Os vídeos deitados' : 'Os Shorts' ?> quase não são vistos:</b> <?= $q ?> vídeos somam <?= $n($v) ?> views.</span></div><?php endforeach; ?><?= $veredito($ruim) ?></div>
  </div>
  <p class="ap">O número grande compara com o vídeo do meio do mesmo tipo: 2× teve o dobro das views, 0,3× teve menos de um terço. Só entram vídeos com 2 a 21 dias no ar.</p>
  <div class="duas">
    <div class="cartao"><h3 style="margin-top:0">Views por vitrine</h3><?= grafico_barras(array_map(fn($k, $v) => [$k, $v['views']], array_keys($plat), $plat)) ?></div>
    <div class="cartao"><h3 style="margin-top:0">Média de views por <?= $C['tema'] ?></h3><?= grafico_barras(array_map(fn($k, $v) => [$k, round($v['views'] / max(1, $v['videos']))], array_keys($porLenda), $porLenda), 'var(--fila)') ?></div>
  </div>
  <?php if ($top): ?><div class="cartao"><h3 style="margin-top:0">Campeão até agora</h3><b><?= $h($top['titulo']) ?></b> <span class="ap">(<?= $h($top['plat']) ?>)</span><div><?= $n($top['views']) ?> views · <?= $n($top['likes'] ?? 0) ?> curtidas</div></div><?php endif; ?>
  <div class="cartao"><h3 style="margin-top:0">Metas de monetização</h3>
    <?php foreach ($metas as [$rot, $a, $b]): ?><div class="meta"><div class="l"><span><?= $h($rot) ?></span><span class="ap"><?= $n($a) ?> / <?= $n($b) ?> · <?= $pct($a, $b) ?></span></div><?= $barra($a, $b) ?></div><?php endforeach; ?>
    <p class="ap">Regras públicas das plataformas em nov/2026; confira no app antes de contar com elas.</p>
  </div>
</section>

<!-- PUBLICAÇÕES: o que saiu e o que não saiu em cada rede -->
<section class="aba" id="aba-posts">
  <p class="sub">O que foi criado e onde saiu. O YouTube é conferido direto no canal, não só no nosso registro.</p>
  <div class="rolar" style="margin-top:12px"><table><thead><tr><th>Vídeo</th><th>Dia</th><th>Tipo</th><th>YouTube</th><th>TikTok</th><th>Instagram</th></tr></thead><tbody>
  <?php foreach (array_slice(array_reverse($dias), 0, 60) as $d): ?><tr><td class="tv"><?= $h($d['lenda'] ?? '') ?></td><td><?= $h(substr($br($d['data'] ?? ''), 0, 5)) ?> <?= $h($d['hora'] ?? '') ?></td><td><?= ($d['tipo'] ?? '') === 'longo' ? 'Deitado' : 'Short' ?></td><?php foreach (['youtube', 'tiktok', 'instagram'] as $r): ?><td><?= $selo($d, $r) ?></td><?php endforeach; ?></tr><?php endforeach; ?>
  </tbody></table></div>
</section>

<!-- LONGOS -->
<section class="aba" id="aba-longos">
  <div class="numeros">
    <div class="num"><b><?= $plat['Longos 16:9']['videos'] ?></b><span>vídeos longos</span></div>
    <div class="num"><b><?= $n($plat['Longos 16:9']['views']) ?></b><span>views</span></div>
    <div class="num"><b><?= $n($horasLongo) ?> h</b><span>horas assistidas</span></div>
    <div class="num"><b><?= $pct($plat['Longos 16:9']['eng'], $plat['Longos 16:9']['views']) ?></b><span>engajamento</span></div>
  </div>
  <h2>Cada vídeo longo</h2><?= tabela($longos, $h, $n) ?>
  <div class="cartao"><h3 style="margin-top:0">O que olhar aqui</h3><ul class="dicas">
    <li><b>Retenção acima de 40%</b> num vídeo de 10+ min é sinal de que o YouTube vai empurrar. Abaixo de 25%, o gancho dos primeiros 20 s precisa mudar.</li>
    <li><b>Horas assistidas</b> é a meta que paga: 4.000 h em 12 meses. Os longos "7 noites" (10 a 14 min) são feitos pra isso.</li>
    <li>Longo que vai bem ganha <b>Parte 2</b> no calendário automaticamente.</li></ul></div>
</section>

<!-- SHORTS -->
<section class="aba" id="aba-shorts">
  <div class="numeros">
    <div class="num"><b><?= $plat['Shorts']['videos'] ?></b><span>Shorts</span></div>
    <div class="num"><b><?= $n($plat['Shorts']['views']) ?></b><span>views</span></div>
    <div class="num"><b><?= $n($plat['Shorts']['videos'] ? $plat['Shorts']['views'] / $plat['Shorts']['videos'] : 0) ?></b><span>média por Short</span></div>
    <div class="num"><b><?= $pct($plat['Shorts']['eng'], $plat['Shorts']['views']) ?></b><span>engajamento</span></div>
  </div>
  <h2>Cada Short</h2><?= tabela($shorts, $h, $n) ?>
  <div class="cartao"><h3 style="margin-top:0">O que olhar aqui</h3><ul class="dicas">
    <li>No Short, a métrica que manda é <b>quantos continuam assistindo</b> depois do 1º segundo. Retenção acima de 80% = gancho bom.</li>
    <li>Engajamento acima de 3% (curtidas + comentários sobre views) é bom pra canal novo.</li>
    <li>Cada Short leva pro próximo da série: quem viu a Parte 1 cai na Parte 2.</li></ul></div>
</section>

<!-- TIKTOK -->
<?php $env = fn($r, $st) => count(array_filter($dias, fn($d) => in_array($d['redes'][$r]['status'] ?? '', $st, true))); ?>
<section class="aba" id="aba-tiktok">
  <div class="numeros">
    <div class="num"><b><?= $env('tiktok', ['PUBLICADO']) ?></b><span>publicados pelo sistema</span></div>
    <div class="num"><b><?= $env('tiktok', ['RASCUNHO']) ?></b><span>enviados como rascunho</span></div>
    <div class="num"><b><?= $env('tiktok', ['ERRO']) ?></b><span>com erro</span></div>
  </div>
  <div class="cartao"><h3 style="margin-top:0">Views e seguidores do TikTok</h3><p style="margin:0">O TikTok ainda não liberou esses números para o nosso aplicativo. Por enquanto, veja no próprio app.</p></div>
</section>

<!-- INSTAGRAM -->
<section class="aba" id="aba-instagram">
  <p class="sub">@grana.com.nico recebe os Shorts dos dois canais, por isso os números são os mesmos nas duas páginas.</p>
  <?php if (!empty($ig['erro'])): ?><div class="cartao" style="border-color:var(--brasa)">A última coleta falhou: <?= $h($ig['erro']) ?></div><?php endif; ?>
  <div class="numeros">
    <div class="num"><b><?= isset($ig['seguidores']) ? $n($ig['seguidores']) : '–' ?></b><span>seguidores</span></div>
    <div class="num"><b><?= count($igv) ?></b><span>vídeos</span></div>
    <div class="num"><b><?= !empty($ig['aviso']) ? '–' : $n($plat['Instagram']['views']) ?></b><span>views</span></div>
    <div class="num"><b><?= $n($plat['Instagram']['eng']) ?></b><span>curtidas + comentários</span></div>
  </div>
  <?php if (!empty($ig['aviso'])): ?><p class="ap">O Instagram não liberou as views: <?= $h($ig['aviso']) ?></p><?php endif; ?>
  <h2>Cada vídeo</h2><?= tabela($igv, $h, $n, false) ?>
</section>

<!-- FUNIL -->
<section class="aba" id="aba-funil">
  <p class="sub">Do primeiro contato até virar fã: quanto cada etapa segura da anterior.</p>
  <div class="duas">
    <div class="cartao"><h3 style="margin-top:0">YouTube (Shorts + longos)</h3><?= funil([
      ['viram um vídeo', $plat['Shorts']['views'] + $plat['Longos 16:9']['views'], ''],
      ['curtiram ou comentaram', $plat['Shorts']['eng'] + $plat['Longos 16:9']['eng'], ''],
      ['se inscreveram (pelos vídeos)', ($plat['Shorts']['insc'] + $plat['Longos 16:9']['insc']) ?: null, 'aparece em 1–2 dias (Analytics)'],
      ['inscritos no canal hoje', $inscritos, ''],
    ], $h, $n) ?></div>
    <div class="cartao"><h3 style="margin-top:0">Instagram</h3><?= funil([
      ['viram um vídeo', $plat['Instagram']['views'], ''],
      ['curtiram ou comentaram', $plat['Instagram']['eng'], ''],
      ['seguem o perfil', (int)($ig['seguidores'] ?? 0), ''],
    ], $h, $n) ?></div>
  </div>
  <div class="cartao"><h3 style="margin-top:0">Onde o funil vaza (e o que a série faz)</h3><ul class="dicas">
    <li><b>Vê e não comenta:</b> todo episódio termina com a votação A ou B.</li>
    <li><b>Comenta e não segue:</b> o voto só aparece no episódio seguinte, então seguir vale a pena.</li>
    <li><b>Segue e não volta:</b> história contínua, com horário fixo e playlist da série em ordem.</li></ul></div>
</section>

<!-- CALENDÁRIO -->
<section class="aba" id="aba-calendario">
  <p class="sub"><?= $h($C['horario']) ?>. <?= !empty($base['atualizado']) ? 'Atualizado em ' . $h(date('d/m/Y H:i', strtotime($base['atualizado']))) : '' ?></p>
  <?php if (!$dias): ?><div class="vazio">O calendário aparece aqui assim que o agendador mandar a primeira atualização.</div><?php else: ?>
  <div class="cal">
  <?php foreach ($dias as $d): $sit = $d['situacao'] ?? '?'; $thumb = $d['thumb'] ?? null; ?>
    <article class="dia">
      <?php if ($thumb && preg_match('#^thumbs/[a-z0-9\-]+\.jpg$#', $thumb)): ?><img src="<?= $h($thumb) ?>" alt="Thumbnail <?= $h($d['lenda'] ?? '') ?>" loading="lazy">
      <?php else: ?><div class="sem"><?= ($d['tipo'] ?? '') === 'longo' ? 'VÍDEO LONGO 16:9' : 'SEM THUMB AINDA' ?></div><?php endif; ?>
      <div class="info">
        <span class="quando"><?= $h($br($d['data'] ?? '')) ?> · <?= $h($d['hora'] ?? '') ?> · <?= ($d['tipo'] ?? '') === 'longo' ? 'Deitado' : 'Short' ?></span>
        <b><?= $h($d['lenda'] ?? '') ?><?= !empty($d['parte']) ? ' · Parte ' . (int)$d['parte'] : '' ?></b>
        <span class="gancho"><?= $h($d['gancho'] ?? '') ?></span>
        <span class="pilula" style="color:<?= $cor[$sit] ?? 'var(--apagado)' ?>">● <?= $h($sit) ?></span>
        <div class="links">
          <?php if (!empty($d['links']['youtube']) && str_starts_with($d['links']['youtube'], 'https://')): ?><a href="<?= $h($d['links']['youtube']) ?>" target="_blank" rel="noopener">YouTube</a><?php endif; ?>
          
        </div>
      </div>
    </article>
  <?php endforeach; ?>
  </div><?php endif; ?>
</section>

<!-- RADAR VIRAL (coletado todo dia antes da produção) -->
<section class="aba" id="aba-radar">
  <?php if (!$RAD): ?><div class="vazio">O radar roda todo dia antes da produção e mostra aqui o que está explodindo no nicho.</div><?php else: ?>
  <p class="sub">O que mais cresceu no nicho nas últimas <?= (int)($RAD['janela_horas'] ?? 72) ?> horas (views por hora) · atualizado <?= $h(date('d/m H:i', strtotime($RAD['atualizado'] ?? 'now'))) ?></p>
  <?php if (!empty($RAD['analise'])): $A = $RAD['analise']; ?>
  <div class="cartao"><h3 style="margin-top:0">Engenharia reversa do dia</h3>
    <?php if (!empty($A['resumo'])): ?><p><?= $h($A['resumo']) ?></p><?php endif; ?>
    <?php foreach (['porque_viralizou' => 'Por que viralizou', 'padroes' => 'Padrões que se repetem', 'nossa_versao' => 'O que virou vídeo nosso'] as $k => $rot): if (empty($A[$k])) continue; ?>
      <h3><?= $rot ?></h3><ul class="dicas"><?php foreach ((array)$A[$k] as $x): ?><li><?= $h(is_array($x) ? implode(' — ', $x) : $x) ?></li><?php endforeach; ?></ul>
    <?php endforeach; ?></div>
  <?php endif; ?>
  <div class="cartao"><h3 style="margin-top:0">Views por hora (top 10)</h3><?= grafico_barras(array_map(fn($v) => [$v['titulo'] ?? '', (float)($v['por_hora'] ?? 0)], array_slice($RAD['top'] ?? [], 0, 10)), $C['cor']) ?></div>
  <div class="cal" style="margin-top:12px">
  <?php foreach (array_slice($RAD['top'] ?? [], 0, 15) as $v): ?>
    <article class="dia">
      <?php if (!empty($v['thumb']) && str_starts_with($v['thumb'], 'https://i.ytimg.com/')): ?><img src="<?= $h($v['thumb']) ?>" alt="" loading="lazy"><?php else: ?><div class="sem"><?= $h($v['formato'] ?? '') ?></div><?php endif; ?>
      <div class="info"><span class="quando"><?= $h($v['formato'] ?? '') ?> · <?= $n($v['por_hora'] ?? 0) ?> views/hora · <?= $n($v['views'] ?? 0) ?> no total</span>
        <b><?= $h($v['titulo'] ?? '') ?></b><span class="gancho"><?= $h($v['canal'] ?? '') ?></span>
        <div class="links"><?php if (!empty($v['link']) && str_starts_with($v['link'], 'https://youtu.be/')): ?><a href="<?= $h($v['link']) ?>" target="_blank" rel="noopener">ver no YouTube</a><?php endif; ?></div></div>
    </article>
  <?php endforeach; ?></div>
  <?php endif; ?>
</section>

<!-- ANÁLISE DA SEMANA (escrita pela análise automática de domingo) -->
<section class="aba" id="aba-semana">
  <?php if (!$REL): ?><div class="vazio">A primeira análise sai na sexta-feira: vídeo por vídeo, quais ganchos e chamadas deram mais retorno, e o plano da semana seguinte já ajustado.</div>
  <?php else: ?>
  <p class="sub">Semana <?= $h($REL['semana'] ?? implode(' a ', array_map($br, $REL['periodo'] ?? []))) ?> · gerada em <?= $h(isset($REL['gerado']) ? date('d/m H:i', strtotime($REL['gerado'])) : '') ?></p>
  <div class="numeros">
    <?php foreach (($REL['numeros'] ?? []) as $k => $v): ?><div class="num"><b><?= is_numeric($v) ? $n($v) : $h($v) ?></b><span><?= $h(str_replace('_', ' ', $k)) ?></span></div><?php endforeach; ?>
    <?php if (isset($REL['nota'])): ?><div class="num"><b style="color:<?= $C['cor'] ?>"><?= $h($REL['nota']) ?>/10</b><span>nota da semana</span></div><?php endif; ?>
  </div>
  <?php if (!empty($REL['erro'])): ?><div class="cartao" style="border-color:var(--brasa)">A análise falhou: <?= $h($REL['erro']) ?></div><?php endif; ?>
  <?php if (!empty($REL['melhores_variantes'])): ?><div class="cartao"><h3 style="margin-top:0">O que mais rendeu (média de views)</h3><?= grafico_barras(array_map(fn($g) => [str_replace('=', ': ', $g['variante'] ?? ''), (float)($g['views_medias'] ?? 0)], array_slice($REL['melhores_variantes'], 0, 8)), $C['cor']) ?><p class="ap">Poucos vídeos por grupo: leia como pista, não como certeza.</p></div><?php endif; ?>
  <?php if (!empty($REL['resumo'])): ?><div class="cartao"><h3 style="margin-top:0">Resumo</h3><p style="margin:0"><?= $h($REL['resumo']) ?></p></div><?php endif; ?>
  <div class="duas">
    <?php if (!empty($REL['melhores_ganchos'])): ?><div class="cartao"><h3 style="margin-top:0">Ganchos que mais seguraram (média de views)</h3><?= grafico_barras(array_map(fn($g) => [$g['tipo'] ?? '', (float)($g['media_views'] ?? 0)], $REL['melhores_ganchos']), $C['cor']) ?>
      <ul class="dicas"><?php foreach ($REL['melhores_ganchos'] as $g): ?><li><b><?= $h($g['tipo'] ?? '') ?>:</b> "<?= $h($g['exemplo'] ?? '') ?>"</li><?php endforeach; ?></ul></div><?php endif; ?>
    <?php if (!empty($REL['melhores_cta'])): ?><div class="cartao"><h3 style="margin-top:0">Chamadas (CTA) que mais deram retorno</h3><?= grafico_barras(array_map(fn($g) => [$g['tipo'] ?? '', (float)($g['media'] ?? 0)], $REL['melhores_cta']), 'var(--ok)') ?>
      <ul class="dicas"><?php foreach ($REL['melhores_cta'] as $g): ?><li><b><?= $h($g['tipo'] ?? '') ?>:</b> "<?= $h($g['exemplo'] ?? '') ?>" <span class="ap"><?= $h($g['medida'] ?? '') ?></span></li><?php endforeach; ?></ul></div><?php endif; ?>
  </div>
  <?php if (!empty($REL['videos'])): ?><h2>Vídeo por vídeo</h2><div class="rolar"><table><thead><tr><th>Vídeo</th><th>Onde</th><th>Views</th><th>Retenção</th><th>Gancho</th><th>Chamada final</th><?php $det = !empty($REL['videos'][0]['veredito']); if ($det): ?><th>O que fez de diferente</th><th>Veredito</th><?php endif; ?></tr></thead><tbody>
    <?php foreach ($REL['videos'] as $v): $vc = ['repetir' => 'var(--ok)', 'ajustar' => 'var(--prod)', 'parar' => 'var(--brasa)'][$v['veredito'] ?? ''] ?? 'var(--apagado)'; ?>
      <tr><td class="tv"><?= $h($v['titulo'] ?? '') ?></td><td><?= $h($v['plataforma'] ?? (($v['tipo'] ?? '') === 'youtube_longo' ? 'Deitado' : 'Short')) ?></td><td><?= $n($v['views'] ?? 0) ?></td><td><?= isset($v['retencao']) || isset($v['retencao_pct']) ? number_format(min(100, $v['retencao'] ?? $v['retencao_pct']), 0) . '%' : '–' ?></td>
        <td style="white-space:normal;min-width:160px;text-align:left"><b><?= $h($v['gancho_tipo'] ?? $v['variante']['gancho'] ?? '–') ?></b><br><span class="ap"><?= $h($v['gancho'] ?? '') ?></span></td><td style="white-space:normal;min-width:140px;text-align:left"><?= $h($v['cta'] ?? $v['variante']['cta'] ?? '–') ?></td>
        <?php if ($det): ?><td style="white-space:normal;min-width:200px;text-align:left"><?= $h($v['nota'] ?? '') ?></td><td><span class="pilula" style="color:<?= $vc ?>"><?= $h($v['veredito'] ?? '') ?></span></td><?php endif; ?></tr>
    <?php endforeach; ?></tbody></table></div><?php endif; ?>
  <div class="duas">
    <?php if (!empty($REL['decisoes'])): ?><div class="cartao"><h3 style="margin-top:0">O que muda a partir de agora</h3><ul class="dicas"><?php foreach ($REL['decisoes'] as $x): ?><li><?= $h($x) ?></li><?php endforeach; ?></ul></div><?php endif; ?>
    <?php if (!empty($REL['proxima_semana'])): ?><div class="cartao"><h3 style="margin-top:0">Plano da próxima semana</h3><?php foreach ($REL['proxima_semana'] as $p): ?><div class="ep"><span class="nn" style="font-size:15px;width:56px"><?= $h($p['dia'] ?? '') ?></span><span><b><?= $h($p['tema'] ?? '') ?></b><br><span class="ap"><?= $h($p['por_que'] ?? '') ?></span></span></div><?php endforeach; ?></div><?php endif; ?>
  </div>
  <div class="duas"><?php foreach (['novidades' => 'Novidades da semana', 'deu_bom' => 'O que deu bom', 'nao_deu_bom' => 'O que não deu bom', 'criacao' => 'Criação', 'radar' => 'Radar da semana'] as $k => $rot): if (empty($REL[$k])) continue; ?>
    <div class="cartao"><h3 style="margin-top:0"><?= $rot ?></h3><ul class="dicas"><?php foreach ((array)$REL[$k] as $kk => $x): ?><li><?= is_string($kk) ? '<b>' . $h(str_replace('_', ' ', $kk)) . ':</b> ' : '' ?><?= $h(is_array($x) ? implode(' — ', $x) : $x) ?></li><?php endforeach; ?></ul></div>
  <?php endforeach; ?></div>
  <?php if (!empty($REL['enquete']['opcoes'])): $votou = array_values(array_filter($refs, fn($r) => str_contains($r['nota'] ?? '', 'VOTO:'))); ?>
  <div class="cartao"><h3 style="margin-top:0">Enquete: <?= $h($REL['enquete']['pergunta'] ?? 'O que você prefere?') ?></h3>
    <p class="sub" style="margin:0 0 8px">Seu voto vai direto pra produção e entra no plano da semana.<?= $votou ? ' Último voto: <b>' . $h(trim(explode('VOTO:', $votou[0]['nota'])[1] ?? '')) . '</b>' : '' ?></p>
    <div class="votos"><?php foreach ($REL['enquete']['opcoes'] as $o): ?><button type="button" class="voto" data-voto="<?= $h($o) ?>"><?= $h($o) ?></button><?php endforeach; ?></div>
    <div class="aviso" id="voto-aviso" role="status"></div></div>
  <?php endif; ?>
  <?php endif; ?>
</section>

<!-- REFERÊNCIAS / IDEIAS -->
<section class="aba" id="aba-refs">
  <div class="grade"><div>
    <h2 style="margin-top:12px">O que você já mandou</h2>
    <div class="refs">
    <?php if (!$refs): ?><div class="vazio">Nada ainda.</div><?php endif; ?>
    <?php foreach (array_slice($refs, 0, 40) as $r): ?>
      <div class="ref">
        <div class="t"><?= $h(date('d/m H:i', strtotime($r['criado'] ?? 'now'))) ?> · <?= $h($r['tipo'] ?? '') ?> · <?= $h($r['status'] ?? 'nova') ?></div>
        <div><?= $h($r['nota'] ?? '') ?></div>
        <?php if (!empty($r['link'])): ?><a href="<?= $h($r['link']) ?>" target="_blank" rel="noopener"><?= $h($r['link']) ?></a><?php endif; ?>
        <?php if (!empty($r['arquivo'])): ?> · <a href="<?= $h($r['arquivo']) ?>" target="_blank">arquivo</a><?php endif; ?>
        <?php if (!empty($r['resposta'])): ?><div style="color:var(--ok)">Produção: <?= $h($r['resposta']) ?></div><?php endif; ?>
      </div>
    <?php endforeach; ?>
    </div></div>
  <aside class="lado" style="margin-top:12px">
    <h2>Sugira uma ideia</h2>
    <p class="sub" style="margin:0">Uma história, um tema, um vídeo que bombou ou um ajuste. A produção lê na próxima madrugada, analisa e responde aqui embaixo de cada ideia (ex.: "bacana, entra no dia 05").</p>
    <form id="form-ref">
      <input type="hidden" name="canal" id="ref-canal" value="<?= $h($C['tag']) ?>">
      <p class="ap" style="margin:10px 0 0">Vai pro canal: <b style="color:<?= $C['cor'] ?>"><?= $h($C['nome']) ?></b> (troque no topo)</p>
      <label for="ref-tipo">Tipo</label>
      <select id="ref-tipo" name="tipo">
        <option value="video">Vídeo de referência (estrutura, ritmo, visual)</option>
        <option value="lenda">Ideia de história ou tema</option>
        <option value="ajuste">Ajuste no estilo dos vídeos</option>
      </select>
      <label for="ref-link">Link (YouTube, TikTok, Instagram…)</label>
      <input id="ref-link" name="link" type="url" placeholder="https://…">
      <label for="ref-nota">O que você quer copiar ou mudar</label>
      <textarea id="ref-nota" name="nota" placeholder="Ex.: quero esse ritmo de cortes e a voz mais lenta no começo"></textarea>
      <label for="ref-arquivo">Arquivo (opcional, até 50 MB)</label>
      <input id="ref-arquivo" name="arquivo" type="file" accept="image/*,video/*,application/pdf">
      <button type="submit" id="ref-enviar">Enviar pra produção</button>
      <div class="aviso" id="ref-aviso" role="status"></div>
    </form>
  </aside></div>
</section>

<script>
const bts = [...document.querySelectorAll('nav.abas button')];
function abre(id) {
  if (!document.getElementById('aba-' + id)) id = 'geral';
  bts.forEach((b) => b.setAttribute('aria-selected', b.dataset.aba === id));
  document.querySelectorAll('.aba').forEach((s) => s.classList.toggle('on', s.id === 'aba-' + id));
}
bts.forEach((b) => b.addEventListener('click', () => { history.replaceState(null, '', '#' + b.dataset.aba); abre(b.dataset.aba); }));
abre(location.hash.slice(1));
document.querySelectorAll('.canais a').forEach((a) => a.addEventListener('click', () => { a.href += location.hash; }));
document.querySelectorAll('.voto').forEach((b) => b.addEventListener('click', async () => {
  const av = document.getElementById('voto-aviso'); av.textContent = 'Enviando voto…';
  const fd = new FormData(); fd.set('tipo', 'lenda'); fd.set('nota', '[<?= $C['tag'] ?>] VOTO: ' + b.dataset.voto);
  try { const j = await (await fetch('api.php?acao=referencia', { method: 'POST', body: fd })).json(); av.textContent = j.ok ? 'Voto registrado: ' + b.dataset.voto : 'Não deu: ' + (j.erro || 'erro'); }
  catch { av.textContent = 'Falhou a conexão.'; }
}));
document.getElementById('form-ref').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, aviso = document.getElementById('ref-aviso'), bt = document.getElementById('ref-enviar');
  bt.disabled = true; aviso.textContent = 'Enviando…';
  try {
    const fd = new FormData(f); fd.set('nota', '[' + document.getElementById('ref-canal').value + '] ' + (fd.get('nota') || ''));
    const r = await fetch('api.php?acao=referencia', { method: 'POST', body: fd });
    const j = await r.json();
    if (j.ok) { aviso.textContent = 'Enviado. A produção usa nas próximas criações.'; setTimeout(() => location.reload(), 900); }
    else aviso.textContent = 'Não deu: ' + (j.erro || 'erro');
  } catch { aviso.textContent = 'Falhou a conexão. Tente de novo.'; }
  bt.disabled = false;
});
</script>
<?php endif; ?>
</div>
</body>
</html>
