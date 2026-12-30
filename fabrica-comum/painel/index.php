<?php
require __DIR__ . '/config.php';
date_default_timezone_set('America/Sao_Paulo');
session_start();
// senha do estúdio: o dono cria no primeiro acesso (fica só o hash em data/senha.hash)
$arqSenha = __DIR__ . '/data/senha.hash';
if (!is_dir(__DIR__ . '/data')) mkdir(__DIR__ . '/data', 0755, true);
$temSenha = is_file($arqSenha);
// passe de 30 dias por aparelho: validade + assinatura feita com o hash da senha (trocar a senha derruba todos)
$passe = fn($ate) => $ate . '.' . hash_hmac('sha256', 'estudio|' . $ate, trim(file_get_contents($arqSenha)));
$biscoito = fn($v, $ate) => setcookie('estudio', $v, ['expires' => $ate, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
$entra = function () use ($passe, $biscoito) { session_regenerate_id(true); $_SESSION['dono'] = 1; $ate = time() + 30 * 86400; $biscoito($passe($ate), $ate); header('Location: ./'); exit; };
if (isset($_POST['senha'])) {
  if (!$temSenha && strlen($_POST['senha']) >= 6) { file_put_contents($arqSenha, password_hash($_POST['senha'], PASSWORD_DEFAULT)); $entra(); }
  if ($temSenha && password_verify($_POST['senha'], trim(file_get_contents($arqSenha)))) $entra();
  $erro = $temSenha ? 'Senha errada.' : 'Use pelo menos 6 caracteres.';
}
if (isset($_GET['sair'])) { session_destroy(); $biscoito('', 1); header('Location: ./'); exit; }
if (empty($_SESSION['dono']) && $temSenha && is_string($_COOKIE['estudio'] ?? null)) {
  $ate = (int)$_COOKIE['estudio'];
  if ($ate > time() && hash_equals($passe($ate), $_COOKIE['estudio'])) $_SESSION['dono'] = 1;
}
$dono = !empty($_SESSION['dono']);
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$n = fn($x) => number_format((float)$x, 0, ',', '.');
$pct = fn($a, $b) => $b > 0 ? number_format(100 * $a / $b, 1, ',', '.') . '%' : '–';
$estado = is_file(__DIR__ . '/data/estado.json') ? json_decode(file_get_contents(__DIR__ . '/data/estado.json'), true) : null;
// dois canais no mesmo painel: ?canal=lendas (padrão) ou ?canal=nico
$CANAIS = [
  'lendas' => ['nome' => 'Lendas do Brasil', 'h1' => 'LENDAS <em>DO BRASIL</em>', 'yt' => 'https://www.youtube.com/@lendasdobrasilanoite', 'tt' => 'https://www.tiktok.com/@lendas.do.brasill', 'tag' => 'LENDAS', 'cor' => '#ff6a3d', 'horario' => 'Todo dia: 8h história completa, 12h terror em que você é o personagem, 18h terror com voto A ou B, 20h O Novo Léo. Deitado às 19h; no fim de cada história votada, ela inteira às 14h', 'tema' => 'formato'],
  'nico' => ['nome' => 'Grana com Nico', 'h1' => 'GRANA <em>COM NICO</em>', 'yt' => 'https://www.youtube.com/@GranacomNico', 'tt' => 'https://www.tiktok.com/@grana.com.nico', 'tag' => 'NICO', 'cor' => '#f5c518', 'horario' => 'Todo dia: 8h, 12h e 20h em pé, e a história das 12h também deitada às 19h', 'tema' => 'formato'],
  'juca' => ['nome' => 'Vai Que, Juca', 'h1' => 'VAI QUE, <em>JUCA</em>', 'yt' => 'https://www.youtube.com/@vaiquejuca', 'tt' => 'https://www.tiktok.com/@vaiquejuca', 'tag' => 'JUCA', 'cor' => '#3ecf8e', 'horario' => 'Todo dia às 18h uma história deitada, e dois vídeos em pé dela no dia seguinte, 12h e 20h. Domingo às 15h, um deles também sai no Lendas', 'tema' => 'formato'],
];
$cn = isset($CANAIS[$_GET['canal'] ?? '']) ? $_GET['canal'] : 'lendas';
$C = $CANAIS[$cn];
// ---------- vendas do TikTok Shop: anotadas pelo dono, só neste servidor (arquivo .php que não mostra nada se alguém abrir) ----------
$arqVendas = __DIR__ . '/data/vendas.php'; $VENDAS = []; $erroVenda = '';
if ($dono) {
  $FICHA = $_SESSION['ficha'] ??= bin2hex(random_bytes(16));
  if (is_file($arqVendas)) $VENDAS = json_decode(substr(file_get_contents($arqVendas), strlen("<?php exit; ?>\n")), true) ?: [];
  if (isset($_POST['venda_produto']) || isset($_POST['apaga_venda'])) {
    $reais = fn($s) => preg_match('/^(\d{1,3}(\.\d{3})+|\d{1,7})(,\d{1,2})?$|^\d{1,7}\.\d{1,2}$/', $s = trim(str_replace('R$', '', (string)$s))) ? (float)(preg_match('/^\d+\.\d{1,2}$/', $s) ? $s : str_replace(['.', ','], ['', '.'], $s)) : null;
    if (!hash_equals($FICHA, (string)($_POST['ficha'] ?? ''))) $erroVenda = 'A página ficou velha. Tente de novo.';
    elseif (isset($_POST['apaga_venda'])) $VENDAS = array_values(array_filter($VENDAS, fn($v) => $v['id'] !== $_POST['apaga_venda']));
    else {
      $vv = $reais($_POST['venda_valor'] ?? ''); $vc = $reais($_POST['venda_comissao'] ?? ''); $vq = (int)($_POST['venda_qtd'] ?? 0); $vd = (string)($_POST['venda_data'] ?? '');
      if ($vv === null || $vc === null || $vc > $vv || $vq < 1 || !preg_match('/^20\d\d-\d\d-\d\d$/', $vd)) $erroVenda = 'Confira os valores: use 29,90, e a comissão não pode ser maior que a venda.';
      else $VENDAS[] = ['id' => bin2hex(random_bytes(6)), 'data' => $vd, 'produto' => mb_substr((string)$_POST['venda_produto'], 0, 120), 'qtd' => min(9999, $vq), 'valor' => $vv, 'comissao' => $vc];
    }
    if (!$erroVenda) { usort($VENDAS, fn($a, $b) => $a['data'] <=> $b['data']); file_put_contents($arqVendas, "<?php exit; ?>\n" . json_encode($VENDAS, JSON_UNESCAPED_UNICODE), LOCK_EX); header('Location: ?canal=' . $cn . '#shop', true, 303); exit; }
  }
}
$base = $cn === 'lendas' ? ($estado ?? []) : ($estado[$cn] ?? []);
$dias = $base['dias'] ?? [];
$M = $base['metricas'] ?? [];
$REL = $base['relatorio'] ?? null;
$RAD = $estado['radar'] ?? null;
$todasRefs = $dono && is_file(__DIR__ . '/data/referencias.json') ? (json_decode(file_get_contents(__DIR__ . '/data/referencias.json'), true) ?: []) : [];
// cada referência leva [LENDAS], [NICO] ou [JUCA] no começo da nota; sem marca = Lendas (as antigas)
$refs = array_values(array_filter($todasRefs, fn($r) => $cn === 'lendas' ? !preg_match('/^\[(NICO|JUCA)\]/', $r['nota'] ?? '') : str_starts_with($r['nota'] ?? '', '[' . $C['tag'] . ']')));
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
$serieDia = $yt['diario'] ?? [];
$barra = fn($a, $b) => '<div class="barra" aria-hidden="true"><i style="width:' . min(100, $b ? 100 * $a / $b : 0) . '%"></i></div>';
$ico = fn($i, $c = '') => '<svg class="ico ' . $c . '" aria-hidden="true"><use href="#i-' . $i . '"/></svg>';
$ytId = fn($d) => preg_match('#^https://(?:youtu\.be/|www\.youtube\.com/(?:shorts/|watch\?v=))([\w-]{11})#', $d['links']['youtube'] ?? '', $m) ? $m[1] : null;
// tipos de abertura em português simples (seção 2.1 do MANUAL-SERIE)
$ABERTURA = ['na_minha_cidade' => 'Na minha cidade…', 'fim_primeiro' => 'Começa pelo fim', 'pergunta' => 'Pergunta', 'numero' => 'Número que espanta', 'grito' => 'Grito ou susto', 'fedor' => 'Situação nojenta', 'segredo' => 'Segredo', 'publico_pediu' => 'O público pediu'];
$abertura = fn($t) => $ABERTURA[$t] ?? ucfirst(str_replace('_', ' ', (string)$t));
// barras deitadas: nome em cima, valor sempre escrito
$barras = function ($itens, $sufixo = '') use ($h, $n) {
  if (!$itens) return '<div class="vazio">Sem dados ainda.</div>';
  $max = max(1, max(array_column($itens, 1))); $o = '<ul class="barras">';
  foreach ($itens as $i) $o .= '<li><div class="l"><span>' . $h($i[0]) . '</span><b>' . $n($i[1]) . $sufixo . '</b></div><div class="trilho" aria-hidden="true"><i style="width:' . max(.5, 100 * $i[1] / $max) . '%"></i></div>' . (!empty($i[2]) ? '<small>' . $h($i[2]) . '</small>' : '') . '</li>';
  return $o . '</ul>';
};
$veredito = function ($l) use ($h, $n) {
  if (!$l) return '<div class="vazio">Ainda sem vídeos suficientes pra comparar.</div>';
  $o = '<ul class="lista">';
  foreach (array_slice($l, 0, 5) as $v) $o .= '<li><b class="vezes">' . number_format($v['x'], 1, ',', '.') . '×</b><span><a href="https://youtu.be/' . rawurlencode($v['id']) . '" target="_blank" rel="noopener">' . $h($v['titulo']) . '</a><small>' . $v['tp'] . ' · ' . $n($v['views']) . ' views' . (isset($v['retencao_pct']) ? ' · assistem ' . number_format(min(100, $v['retencao_pct']), 0) . '%' : '') . '</small></span></li>';
  return $o . '</ul>';
};
// erro técnico -> frase que o dono entende
$explica = fn($e) => preg_match('/link público: HTTP 404/', $e) ? 'O vídeo não chegou ao link público, e a rede não achou o arquivo. Corrigido em 22/12: os próximos vão.' : (preg_match('/Buffer/i', $e) ? 'O Buffer não publicou: ' . $e : $e);
// uma etiqueta por rede: ícone da rede + símbolo + palavra (nunca só cor)
$selo = function ($d, $rede) use ($h, $ico, $explica) {
  $nome = ['youtube' => 'YouTube', 'tiktok' => 'TikTok', 'instagram' => 'Instagram'][$rede]; $l = null; $dica = '';
  if ($rede === 'youtube') { $s = $d['situacao'] ?? '?'; $l = $d['links']['youtube'] ?? null; $t = $s === 'publicado' ? 'ok' : ($s === 'agendado' ? 'hora' : (preg_match('/erro|não saiu|atrasado|apagado/', $s) ? 'erro' : 'pausa')); }
  elseif (empty($d['novela']) || ($d['tipo'] ?? '') === 'longo') { $s = 'só YouTube'; $t = 'nada'; }
  else {
    $r = $d['redes'][$rede] ?? null; $l = $r['link'] ?? null;
    [$s, $t] = ['PUBLICADO' => ['publicado', 'ok'], 'AGENDADO' => ['agendado', 'hora'], 'NAO_VAI' => ['não vai', 'nada'], 'RASCUNHO' => ['toque em Postar', 'pausa'], 'PUBLICANDO' => ['conferir no app', 'pausa'], 'ERRO' => ['erro', 'erro']][$r['status'] ?? ''] ?? ['ainda não enviado', 'pausa'];
    $dica = $s === 'erro' ? mb_strimwidth($r['erro'] ?? '', 0, 120, '…') : ($s === 'não vai' ? 'O Instagram recebe 4 por dia, somando os dois canais' : '');
  }
  // a hora já passou e a conferência ainda não rodou: não dizer que está só agendado
  if ($s === 'agendado' && strtotime(($d['data'] ?? '') . ' ' . ($d['hora'] ?? '')) < time()) { $s = 'deu a hora, conferindo'; $t = 'pausa'; }
  $x = $ico($rede) . '<span class="so-leitor">' . $nome . ': </span>' . $ico('s-' . $t, 's') . '<span>' . $h($s) . ($s === 'erro' && $dica ? '<small class="motivo">' . $h($explica($dica)) . '</small>' : '') . '</span>';
  $a = ' class="selo ' . $t . '"' . ($dica ? ' title="' . $h($dica) . '"' : '');
  return $l && str_starts_with($l, 'https://') ? "<a$a href=\"" . $h($l) . "\" target=\"_blank\" rel=\"noopener\">$x</a>" : "<span$a>$x</span>";
};
function tabela($l, $h, $n, $comRet = true, $views = true) {
  if (!$l) return '<div class="vazio">Nenhum vídeo ainda.</div>';
  $o = '<div class="rolar" tabindex="0" role="region" aria-label="Tabela de vídeos"><table class="ord"><thead><tr><th scope="col">Vídeo</th>' . ($views ? '<th scope="col">Views</th>' : '') . '<th scope="col">Curtidas</th><th scope="col">Coment.</th>' . ($views ? '<th scope="col">Engaj.</th>' : '') . ($comRet ? '<th scope="col">Assistem</th><th scope="col">Inscritos</th>' : '') . '</tr></thead><tbody>';
  $c = fn($x, $t) => '<td data-v="' . ($x === null ? -1 : (float)$x) . '">' . $t . '</td>';
  foreach ($l as $v) {
    $e = ($v['views'] ?? 0) ? 100 * (($v['likes'] ?? 0) + ($v['comentarios'] ?? 0)) / $v['views'] : null;
    $link = !empty($v['link']) && str_starts_with($v['link'], 'https://') ? $v['link'] : (!empty($v['id']) ? 'https://youtu.be/' . rawurlencode($v['id']) : null);
    $o .= '<tr><th scope="row">' . ($link ? '<a href="' . $h($link) . '" target="_blank" rel="noopener">' . $h($v['titulo'] ?? '') . '</a>' : $h($v['titulo'] ?? '')) . '</th>' . ($views ? $c($v['views'] ?? 0, $n($v['views'] ?? 0)) : '') . $c($v['likes'] ?? 0, $n($v['likes'] ?? 0)) . $c($v['comentarios'] ?? 0, $n($v['comentarios'] ?? 0)) . ($views ? $c($e, $e === null ? '–' : number_format($e, 1, ',', '.') . '%') : '');
    if ($comRet) $o .= $c($v['retencao_pct'] ?? null, isset($v['retencao_pct']) ? number_format($v['retencao_pct'], 0) . '%' : '<small>em 1 a 3 dias</small>') . $c($v['inscritos_ganhos'] ?? null, isset($v['inscritos_ganhos']) ? '+' . (int)$v['inscritos_ganhos'] : '–');
    $o .= '</tr>';
  }
  return $o . '</tbody></table></div>';
}
// ---------- capas, chance e cartões de vídeo ----------
$FORMA = ['O Novo Léo' => 'leo', 'Na minha cidade' => 'cidade', 'Nessa cidade' => 'cidade', 'Suspense' => 'suspense', 'Terror A ou B' => 'suspense', 'Terror em primeira pessoa' => 'suspense', 'Novela com votação' => 'novela', 'História solta' => 'solta', 'Maratona' => 'maratona', 'História longa' => 'longa', 'Corte em pé' => 'corte'];
$emoji = fn($s) => preg_match('/[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]/u', (string)$s, $m) ? $m[0] : '🎬';
// antes de sair o vídeo é privado e não tem capa pública: entra o emoji do título; depois entra a capa de verdade, em pé
$capa = function ($d, $dentro = '') use ($h, $ytId, $emoji, $FORMA) {
  $t = $d['thumb'] ?? ''; $id = ($d['situacao'] ?? '') === 'publicado' ? $ytId($d) : null;
  $src = preg_match('#^thumbs/[a-z0-9\-]+\.jpg$#', $t) ? $t : ($id ? "https://i.ytimg.com/vi/$id/" . (($d['tipo'] ?? '') === 'longo' ? 'mqdefault' : 'oar2') . '.jpg' : null);
  return '<div class="capa f-' . ($FORMA[$d['formato'] ?? ''] ?? 'solta') . '"><span class="emo" aria-hidden="true">' . $emoji($d['gancho'] ?? '') . '</span>' . ($src ? '<img src="' . $h($src) . '" alt="" loading="lazy" onerror="this.remove()">' : '') . $dentro . '</div>';
};
$dec = fn($x, $c = 1) => number_format((float)$x, $c, ',', '.');
$nivel = fn($c) => $c['pct'] >= 1.25 * $c['base'] ? ['acima da média do canal', 'ok', 'sobe'] : ($c['pct'] <= .8 * $c['base'] ? ['abaixo da média do canal', 'erro', 'cai'] : ['na média do canal', 'nada', 's-nada']);
$chance = function ($d) use ($nivel, $ico) {
  if (empty($d['chance'])) return ''; [$t, $c, $i] = $nivel($d['chance']);
  return '<a class="chance t-' . $c . '" href="#funil" title="Chance de passar do dobro do normal: ' . $t . '">' . $ico($i) . '<span>Chance de estourar: <b>' . (int)$d['chance']['pct'] . '%</b></span></a>';
};
$FU = $base['funil'] ?? []; $normal = (int)($FU['normal'] ?? 0);
$semana = fn($dt) => ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][(int)date('w', strtotime($dt))];
$codigo = fn($l) => preg_match('#/(?:video|reel|p)/([\w-]+)#', (string)$l, $m) ? $m[1] : '';
$kilo = fn($x) => $x >= 1e6 ? $dec($x / 1e6) . ' mi' : ($x >= 1e4 ? $dec($x / 1e3, 0) . ' mil' : $n($x));
// números de um vídeo em cada rede, como etiquetas que abrem o post
$porRede = function ($d) use ($h, $n, $ico) {
  $o = '';
  foreach (['youtube' => 'YouTube', 'tiktok' => 'TikTok', 'instagram' => 'Instagram'] as $r => $nome) {
    $x = $r === 'youtube' ? ['link' => $d['links']['youtube'] ?? null, 'status' => 'PUBLICADO'] + ($d['numeros'] ?? []) : ($d['redes'][$r] ?? []);
    if (($x['status'] ?? '') !== 'PUBLICADO') continue;
    $t = !empty($x['views']) || ($r === 'youtube' && isset($x['views'])) ? $n($x['views']) . ' views' : (isset($x['likes']) ? $n($x['likes']) . ' curtidas' : 'no ar');
    $l = $x['link'] ?? ''; $c = $ico($r) . '<span class="so-leitor">' . $nome . ': </span><span>' . $t . '</span>';
    $o .= str_starts_with((string)$l, 'https://') ? '<a class="mini" href="' . $h($l) . '" target="_blank" rel="noopener">' . $c . '</a>' : '<span class="mini">' . $c . '</span>';
  }
  return $o;
};
// ---------- TikTok e Instagram: as contas juntas ----------
$redeTela = function ($rede) use ($estado, $igv, $codigo) {
  $s = ['posts' => [], 'agendados' => 0, 'erros' => 0]; $igPor = []; if ($rede === 'instagram') foreach ($igv as $v) $igPor[$codigo($v['link'] ?? '')] = $v;
  foreach (['lendas' => $estado['dias'] ?? [], 'nico' => $estado['nico']['dias'] ?? []] as $ct => $l) foreach ($l as $d) {
    $r = $d['redes'][$rede] ?? []; $st = $r['status'] ?? ''; if ($st === 'AGENDADO') $s['agendados']++; if ($st === 'ERRO') $s['erros']++; if ($st !== 'PUBLICADO') continue;
    $k = $codigo($r['link'] ?? ''); $v = $igPor[$k] ?? []; unset($igPor[$k]);
    $s['posts'][] = ['conta' => $ct, 'd' => $d, 'titulo' => $d['lenda'] ?? '', 'link' => $r['link'] ?? ($v['link'] ?? null), 'quando' => $d['data'] . ' ' . $d['hora'], 'views' => ($r['views'] ?? 0) ?: (($v['views'] ?? 0) ?: null), 'likes' => max($r['likes'] ?? 0, $v['likes'] ?? 0), 'comentarios' => max($r['comentarios'] ?? 0, $v['comentarios'] ?? 0), 'compart' => $r['compart'] ?? null];
  }
  foreach ($igPor as $v) $s['posts'][] = ['conta' => 'antes', 'd' => null, 'titulo' => trim(preg_replace('/#\S+/u', '', $v['titulo'] ?? '')) ?: 'Sem título', 'link' => $v['link'], 'quando' => date('Y-m-d H:i', strtotime($v['publicado'] ?? 'now')), 'views' => ($v['views'] ?? 0) ?: null, 'likes' => $v['likes'] ?? 0, 'comentarios' => $v['comentarios'] ?? 0, 'compart' => null];
  usort($s['posts'], fn($a, $b) => $b['quando'] <=> $a['quando']); return $s;
};
$TT = $redeTela('tiktok'); $IG = $redeTela('instagram');
$NOMECT = ['lendas' => 'Lendas do Brasil', 'nico' => 'Grana com Nico', 'antes' => 'Posts de antes'];
$mostraRede = function ($rede, $S, $perfis) use ($h, $n, $dec, $ico, $capa, $soma, $NOMECT, $ig, $estado, $br, $pct) {
  $P = $S['posts']; $medidos = array_values(array_filter($P, fn($p) => $p['views'])); $tem = count($medidos) > 0; $forca = fn($p) => $tem ? (int)$p['views'] : $p['likes'] + $p['comentarios'];
  $vs = $soma($P, 'views'); $eng = $soma($medidos, 'likes') + $soma($medidos, 'comentarios') + $soma($medidos, 'compart');
  echo '<div class="numeros">';
  foreach (array_filter([$rede === 'instagram' ? ['Seguidores', isset($ig['seguidores']) ? $n($ig['seguidores']) : '–', 'gente'] : null, ['Views somadas', $tem ? $n($vs) : '–', 'olho'], ['Curtidas', $n($soma($P, 'likes')), 'curtir'], ['Comentários', $n($soma($P, 'comentarios')), 'voto'], ['Vídeos no ar', count($P), 'play'], ['Agendados', $S['agendados'], 'agenda'], $S['erros'] ? ['Com erro', $S['erros'], 's-erro'] : null]) as [$r, $v, $i]) echo '<div class="num"><span class="r">' . $ico($i) . $r . '</span><b>' . $v . '</b></div>';
  echo '</div>';
  if (!$P) { echo '<div class="vazio" style="margin-top:16px">Nenhum vídeo publicado ainda.</div>'; return; }
  echo '<div class="duas">';
  foreach (['lendas', 'nico'] as $ct) {
    $l = array_values(array_filter($P, fn($p) => $p['conta'] === $ct)); $m = array_values(array_filter($l, fn($p) => $p['views'])); $f = $tem ? array_map($forca, $m) : array_map($forca, $l); sort($f);
    echo '<div class="cartao conta" style="--c:' . ($ct === 'nico' ? 'var(--b)' : 'var(--a)') . '"><div class="topo-c"><h3><i class="ponto"></i>' . $NOMECT[$ct] . '</h3><a href="' . $h($perfis[$ct]) . '" target="_blank" rel="noopener">Abrir o perfil</a></div><div class="trio"><div><b>' . count($l) . '</b><span>vídeos</span></div><div><b>' . ($tem ? $n($soma($l, 'views')) : $n($soma($l, 'likes'))) . '</b><span>' . ($tem ? 'views' : 'curtidas') . '</span></div><div><b>' . ($f ? $n($f[intdiv(count($f), 2)]) : '–') . '</b><span>' . ($tem ? 'views' : 'reações') . ' no vídeo do meio</span></div></div></div>';
  }
  echo '</div><div class="cartao"><div class="topo-c"><h3>' . ($tem ? 'Views' : 'Curtidas e comentários') . ' de cada vídeo, do mais antigo ao mais novo</h3><div class="leg"><span><i style="background:var(--a)"></i>Lendas</span><span><i style="background:var(--b)"></i>Nico</span></div></div><div class="graf" data-graf="rede" data-rede="' . $rede . '"></div></div>';
  $top = array_values(array_filter($P, fn($p) => $p['d'])); usort($top, fn($a, $b) => $forca($b) <=> $forca($a));
  echo '<div class="cab"><h3 class="h22">Os que mais renderam</h3></div><div class="vids">';
  foreach (array_slice($top, 0, 6) as $i => $p) echo '<article class="vid">' . $capa(['situacao' => 'publicado'] + $p['d'], '<b class="pos">' . ($i + 1) . 'º</b>') . '<div class="txt"><small>' . $NOMECT[$p['conta']] . ' · ' . $h(substr($br(substr($p['quando'], 0, 10)), 0, 5)) . '</small><h4><a href="' . $h($p['link'] ?? '#') . '" target="_blank" rel="noopener">' . $h($p['titulo']) . '</a></h4><p class="ap"><b class="claro">' . ($p['views'] ? $n($p['views']) . ' views' : $n($p['likes']) . ' curtidas') . '</b>' . ($p['views'] ? ' · ' . $n($p['likes']) . ' curtidas' : '') . ' · ' . $n($p['comentarios']) . ' comentários</p></div></article>';
  echo '</div><div class="cartao"><h3>Todos os vídeos</h3><div class="rolar" tabindex="0" role="region" aria-label="Todos os vídeos"><table class="ord"><thead><tr><th scope="col">Vídeo</th><th scope="col">Canal</th><th scope="col">Dia</th>' . ($tem ? '<th scope="col">Views</th>' : '') . '<th scope="col">Curtidas</th><th scope="col">Coment.</th>' . ($tem ? '<th scope="col">Curtem</th>' : '') . '</tr></thead><tbody>';
  foreach ($P as $p) echo '<tr><th scope="row"><a href="' . $h($p['link'] ?? '#') . '" target="_blank" rel="noopener">' . $h($p['titulo']) . '</a></th><td data-v="' . ord($p['conta'][0]) . '">' . ['lendas' => 'Lendas', 'nico' => 'Nico', 'antes' => 'Antes'][$p['conta']] . '</td><td data-v="' . strtotime($p['quando']) . '">' . $h(substr($br(substr($p['quando'], 0, 10)), 0, 5)) . '</td>' . ($tem ? '<td data-v="' . (int)$p['views'] . '">' . ($p['views'] ? $n($p['views']) : '–') . '</td>' : '') . '<td data-v="' . $p['likes'] . '">' . $n($p['likes']) . '</td><td data-v="' . $p['comentarios'] . '">' . $n($p['comentarios']) . '</td>' . ($tem ? '<td data-v="' . ($p['views'] ? $p['likes'] / $p['views'] : -1) . '">' . $pct($p['likes'], (int)$p['views']) . '</td>' : '') . '</tr>';
  $q = $estado['nossas']['quando'] ?? null;
  echo '</tbody></table></div><p class="ap" style="margin-bottom:0">' . ($q ? 'Contado em ' . $h(date('d/m \à\s H:i', strtotime($q))) . ', uma vez por dia. ' : '') . '“–” quer dizer que a rede ainda não informou o número.</p></div>';
};

// ---------- o que saiu e o que sai ----------
$hoje = date('Y-m-d'); $amanha = date('Y-m-d', strtotime('+1 day'));
// tudo o que se sabe de um vídeo, aberto só quando o dono toca em "Ver detalhes"
$detalhe = function ($d) use ($h, $n, $explica, $cn) {
  $q = strtotime($d['data'] . ' ' . (($d['hora'] ?? '') === '—' ? '00:00' : $d['hora'])); $nu = $d['numeros'] ?? null; $l = [];
  $l['Sai'] = date('d/m', $q) . ' às ' . str_replace(':00', 'h', $d['hora'] ?? '');
  $l['Situação'] = $d['situacao'] ?? '';
  if (!empty($d['titulo_yt'])) $l['Título'] = $d['titulo_yt'];
  if (!empty($d['descricao'])) $l['Descrição'] = $d['descricao'];
  if (!empty($d['cenas'])) $l['Tamanho'] = $d['cenas'] . ' cenas, ' . $n($d['letras'] ?? 0) . ' letras de fala' . (($d['letras'] ?? 0) ? ' (cerca de ' . max(1, round(($d['letras']) / 15)) . ' s)' : '');
  if ($nu) $l['Números'] = $n($nu['views'] ?? 0) . ' views · ' . $n($nu['likes'] ?? 0) . ' curtidas · ' . $n($nu['comentarios'] ?? 0) . ' comentários' . (isset($nu['retencao']) ? ' · assistem ' . (int)$nu['retencao'] . '%' : '');
  foreach (['tiktok' => 'TikTok', 'instagram' => 'Instagram'] as $r => $nome) if (!empty($d['redes'][$r])) { $x = $d['redes'][$r]; $l[$nome] = strtolower($x['status'] ?? '') . (!empty($x['erro']) ? ': ' . $explica($x['erro']) : ''); }
  $l['Pasta'] = $d['pasta'] ?? '';
  // o vídeo pronto fica no link público (release "videos"); só os Shorts das séries vão pra lá
  $arq = ($d['tipo'] ?? '') !== 'longo' && $cn !== 'juca' && in_array($d['situacao'] ?? '', ['agendado', 'publicado']) ? 'https://github.com/JefersonBueno08/fabrica-canais/releases/download/videos/' . rawurlencode($cn . '-' . ($d['pasta'] ?? '')) . '-9x16.mp4' : null;
  $o = '<details class="detalhe"><summary>' . ($arq ? 'Assistir e ver detalhes' : 'Ver detalhes') . '</summary>' . ($arq ? '<video class="player" controls preload="none" playsinline src="' . $h($arq) . '"></video>' : '') . '<dl>';
  foreach ($l as $k => $v) $o .= '<dt>' . $h($k) . '</dt><dd>' . nl2br($h($v)) . '</dd>';
  return $o . '</dl>' . (!empty($d['links']['youtube']) ? '<p><a href="' . $h($d['links']['youtube']) . '" target="_blank" rel="noopener">Abrir no YouTube</a></p>' : '') . '</details>';
};
$grade = function ($dt) use ($dias, $h, $selo, $capa, $abertura, $chance, $cn, $detalhe) {
  $l = $cn === 'juca' ? [] : ['08:00' => null, '12:00' => null, '18:00' => null, '20:00' => null];
  foreach ($dias as $d) if (($d['data'] ?? '') === $dt) $l[$d['hora'] ?? ''] = $d;
  if (!$l) return '<div class="vazio">Nenhum vídeo neste dia. A próxima história está na <a href="#calendario">agenda</a>.</div>';
  ksort($l); $o = '<ol class="slots">';
  foreach ($l as $hr => $d) {
    $vazio = $cn === 'lendas' ? ['08:00' => ['Nessa cidade completa', 'A história completa de amanhã é escrita hoje, de manhã cedo.'], '12:00' => ['Terror em primeira pessoa', 'A história de amanhã é escrita hoje, de manhã cedo.'], '18:00' => ['Terror A ou B', 'A próxima parte é escrita às 4h30 do próprio dia, depois de contar os votos.'], '20:00' => ['O Novo Léo', 'O episódio do Léo é escrito de manhã, depois de contar os votos.']][$hr] ?? ['História solta', 'Ainda não foi criado.']
      : [$hr === '18:00' ? 'Novela com votação' : 'História solta', $hr === '18:00' ? 'O episódio é escrito às 4h30 do próprio dia, depois de contar os votos.' : 'Ainda não foi criado. O roteiro é escrito às 4h30 da manhã.'];
    $tipo = $d ? $h($d['formato'] ?? '') : $h($vazio[0]);
    $o .= '<li class="slot"' . ($d ? ' data-quando="' . $h($dt . 'T' . $hr . ':00-03:00') . '"' : '') . '><div class="horario"><b>' . $h(str_replace(':00', 'h', $hr)) . '</b><span>' . $tipo . '</span></div>';
    $o .= $d ? $capa($d) . '<h4>' . $h($d['lenda'] ?? '') . '</h4>' . (!empty($d['abertura']) && !in_array($d['formato'] ?? '', ['Nessa cidade', 'Na minha cidade', 'Suspense', 'Terror A ou B', 'Terror em primeira pessoa']) ? '<p class="ap">Abertura: ' . $h($abertura($d['abertura'])) . '</p>' : '') . (($d['situacao'] ?? '') === 'publicado' ? '' : $chance($d)) . '<div class="selos">' . $selo($d, 'youtube') . ($cn === 'juca' ? '' : $selo($d, 'tiktok') . $selo($d, 'instagram')) . '</div>' . $detalhe($d)
      : '<p class="ap">' . $h($vazio[1]) . '</p>';
    $o .= '</li>';
  }
  return $o . '</ol>';
};
// ---------- votos ----------
$V = $base['votos'] ?? []; $hist = $V['historico'] ?? [];
$duelo = function ($e, $grande = false) use ($h, $n, $ico) {
  $a = (int)($e['A'] ?? 0); $b = (int)($e['B'] ?? 0); $t = $a + $b; $pa = $t ? (int)round(100 * $a / $t) : 0; $w = $e['vencedor'] ?? null;
  $lado = fn($k, $q, $p) => '<div class="lado-' . $k . ($w === $k ? ' ganhou' : '') . '"><div class="letra">' . $k . '</div><div><b>' . $n($q) . ' voto' . ($q === 1 ? '' : 's') . ($t ? ' · ' . $p . '%' : '') . '</b><span>' . $h(rtrim($e['opcao' . $k] ?? '', '.')) . '</span>' . ($w === $k ? '<em>' . $ico('s-ok') . 'na frente</em>' : '') . '</div></div>';
  return '<div class="duelo' . ($grande ? ' grande' : '') . '"><div class="lados">' . $lado('A', $a, $pa) . $lado('B', $b, 100 - $pa) . '</div>' . ($t ? '<div class="divide" aria-hidden="true">' . ($a ? '<i class="a" style="flex:' . $a . '"></i>' : '') . ($b ? '<i class="b" style="flex:' . $b . '"></i>' : '') . '</div>' : '<p class="ap">Ninguém votou ainda.</p>') . '</div>';
};
// ---------- virais e vídeos de fora: rede, capa, tocador e qual virou vídeo nosso ----------
$redeDe = fn($l) => str_contains((string)$l, 'tiktok.com') ? 'tiktok' : (str_contains((string)$l, 'instagram.com') ? 'instagram' : (preg_match('#^https?://(?!([\w-]+\.)*(youtube|youtu)\.)#', (string)$l) ? 'olho' : 'youtube'));
$chaveV = fn($l) => $ytId(['links' => ['youtube' => $l]]) ?? ($codigo($l) ?: (string)$l);
$tocador = function ($l) use ($redeDe, $chaveV) { $k = $chaveV($l); if (!preg_match('/^[\w-]{5,30}$/', $k)) return ''; return ['youtube' => "https://www.youtube-nocookie.com/embed/$k?autoplay=1", 'tiktok' => "https://www.tiktok.com/player/v1/$k?autoplay=1", 'instagram' => "https://www.instagram.com/reel/$k/embed/"][$redeDe($l)]; };
$capaV = function ($v, $dentro = '') use ($h, $ico, $emoji, $kilo, $redeDe, $chaveV, $codigo, $estado) {
  $rd = $redeDe($v['link']); $k = $chaveV($v['link']); $src = $rd === 'youtube' ? "https://i.ytimg.com/vi/$k/" . (($v['duracao_s'] ?? 0) > 180 ? 'hqdefault' : 'oar2') . '.jpg' : ($estado['capas'][$k] ?? ($rd === 'instagram' && $codigo($v['link']) ? "https://www.instagram.com/p/$k/media/?size=m" : ''));
  return '<div class="capa f-' . $rd . '"><span class="emo" aria-hidden="true">' . $emoji($v['titulo'] ?? '') . '</span>' . (str_starts_with($src, 'https://') ? '<img src="' . $h($src) . '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') . '<b class="hora">' . $ico($rd) . '<span class="so-leitor">' . $rd . '</span>' . (!empty($v['views']) ? $kilo((float)$v['views']) : '') . '</b>' . $dentro . '</div>'; };
$ANA = $estado['analise']['videos'] ?? [];
$FEITOS = []; foreach (['lendas' => $estado['dias'] ?? [], 'nico' => $estado['nico']['dias'] ?? [], 'juca' => $estado['juca']['dias'] ?? []] as $k => $l) foreach ($l as $d) if (!empty($d['inspirado'])) $FEITOS[$chaveV($d['inspirado'])] ??= [$k, $d];
// ---------- últimos 7 dias fechados contra os 7 anteriores ----------
$soma7 = fn($de, $f) => array_sum(array_map($f, array_slice($serieDia, $de, 7)));
$sete = count($serieDia) >= 14; $fv = fn($d) => $d['views'] ?? 0; $fs = fn($d) => ($d['ganhos'] ?? 0) - ($d['perdidos'] ?? 0);
$v7 = $soma7(-7, $fv); $s7 = $soma7(-7, $fs); $sAntes = $soma7(-14, $fs); $vDif = $v7 - $soma7(-14, $fv);
$mais = fn($x) => ($x > 0 ? '+' : '') . $n($x);
$ultDia = $serieDia ? end($serieDia)['dia'] : null;
$emBarras = function ($l) use ($novela) { usort($l, fn($a, $b) => ($a['publicado'] ?? '') <=> ($b['publicado'] ?? '')); return array_map(fn($v) => ['t' => $v['titulo'] ?? '', 'c' => isset($novela[$v['id'] ?? '']) ? 'nova' : 'antigo', 'q' => $v['publicado'] ?? '', 'v' => (int)($v['views'] ?? 0), 'r' => 0], $l); };
$DADOS = ['diario' => array_map(fn($d) => ['dia' => $d['dia'], 'views' => (int)$d['views'], 'saldo' => (int)$fs($d)], $serieDia),
  
  'rede' => array_map(fn($S) => array_map(fn($p) => ['t' => $p['titulo'], 'c' => $p['conta'], 'q' => $p['quando'], 'v' => (int)$p['views'], 'r' => $p['likes'] + $p['comentarios']], array_reverse(array_values(array_filter($S['posts'], fn($p) => $p['conta'] !== 'antes')))), ['tiktok' => $TT, 'instagram' => $IG]) + ['curtos' => $emBarras($shorts), 'longos' => $emBarras($longos), 'semana' => array_map(fn($d, $i) => ['t' => $semana($d['dia']), 'c' => $i < count($serieDia) - 7 ? 'antes' : 'agora', 'q' => $d['dia'], 'v' => (int)$d['views'], 'r' => 0], array_slice($serieDia, -14), array_slice(array_keys($serieDia), -14))]];
$MENU = ['Dia a dia' => ['viral' => ['Painel viral', 'ideia'], 'tudo' => ['Hoje em tudo', 'agenda'], 'geral' => ['Início', 'casa'], 'publico' => ['Votos', 'voto'], 'calendario' => ['Agenda', 'agenda'], 'publicados' => ['Publicados', 's-ok']], 'Números' => ['shorts' => ['YouTube', 'youtube'], 'instagram' => ['Instagram', 'instagram'], 'tiktok' => ['TikTok', 'tiktok']], 'Ganhar dinheiro' => ['shop' => ['TikTok Shop', 'saco']], 'Virar viral' => ['radar' => ['Possíveis virais', 'radar'], 'tendencias' => ['Testes de tendência', 'funil'], 'videosref' => ['Vídeos de referência', 'play'], 'referencias' => ['O que aprendemos', 'ideia']], 'Melhorar' => ['funil' => ['Funil e testes', 'funil'], 'semana' => ['Semana', 'agenda']]];
if ($cn === 'juca') unset($MENU['Dia a dia']['publico']); // sem votação neste canal
$SHOP = $estado['tiktokShop'] ?? ['videos' => [], 'vitrine' => []];
?><!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#170b2b">
<title>Estúdio Bueno · LENDAS, NICO e JUCA</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Paytone+One&family=Figtree:wght@400;500;600;700;800&display=swap">
<style>
:root{--noite:#170b2b;--sup:#23133d;--sup2:#331e57;--linha:#48306f;--texto:#fff6ea;--apagado:#cbbbe0;--tinta:#170b2b;--a:#338ced;--b:#e76624;--ok:#45d483;--alerta:#f3b04b;--erro:#ff8fae;
--ft:"Paytone One","Arial Black",sans-serif;--fx:"Figtree",system-ui,sans-serif;--lado:232px;color-scheme:dark}
*{box-sizing:border-box}html{font-synthesis:none}[hidden]{display:none!important}body{margin:0;background:var(--noite);color:var(--texto);font:16px/1.5 var(--fx);min-height:100vh}
a{color:var(--canal);text-underline-offset:3px}h1,h2,h3,h4{font-family:var(--ft);line-height:1.2;margin:0}h2{font-size:clamp(25px,3.2vw,36px);font-weight:900;letter-spacing:-.02em}h3{font-size:19px;font-weight:800;letter-spacing:.005em}.h22{font-size:22px}
small,.ap{color:var(--apagado);font-size:14px}.sub{color:var(--apagado);margin:6px 0 0;max-width:68ch}
.ico{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.so-leitor{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.pular{position:fixed;left:12px;top:-80px;z-index:50;background:#fff;color:var(--tinta);padding:12px 18px;border-radius:10px;font-weight:700}.pular:focus{top:12px}
:focus-visible{outline:3px solid #fff;outline-offset:2px;border-radius:8px}main:focus{outline:0}
.menu{position:fixed;inset:0 auto 0 0;width:var(--lado);padding:20px 14px;background:var(--noite);overflow-y:auto;display:flex;flex-direction:column;gap:4px;z-index:20}
.marca{font:900 24px/1 var(--ft);letter-spacing:-.03em;padding:4px 10px 10px}.marca b{color:var(--canal)}.marca small{display:block;font:500 14px var(--fx);letter-spacing:0;margin-top:8px}
.menu .grupo{font-size:14px;font-weight:600;color:var(--apagado);padding:14px 12px 4px}
.menu a{display:flex;align-items:center;gap:12px;min-height:46px;flex:none;padding:0 12px;border-radius:12px;color:var(--texto);text-decoration:none;font-weight:600;transition:background .15s}
.menu a:hover{background:var(--sup2)}.menu a[aria-current=page]{background:var(--canal);color:var(--tinta);font-weight:800}.menu .fim{margin-top:auto;padding-top:14px}
.embaixo,.folha{display:none}
main,.topo{margin-left:var(--lado);padding-inline:clamp(16px,3vw,36px);max-width:1400px}main{padding-bottom:60px}
.topo{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-block:20px 8px}
.canais{display:flex;background:var(--sup);border-radius:14px;padding:4px}.canais a{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:10px;color:var(--texto);text-decoration:none;font-weight:700}.canais a::before{content:"";width:10px;height:10px;border-radius:50%;background:var(--c)}.canais a[aria-current]{background:var(--c);color:var(--tinta)}.canais a[aria-current]::before{background:var(--tinta)}
.redes{display:flex;gap:8px;margin-left:auto}.redes a{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid var(--linha);border-radius:12px;background:var(--sup);color:var(--texto);text-decoration:none;font-weight:600;font-size:15px}.redes a:hover{border-color:var(--canal)}
.aba{display:none}.aba.on{display:block;animation:entra .35s cubic-bezier(.2,.8,.2,1)}@keyframes entra{from{transform:translateY(10px)}}
.cab{display:flex;align-items:end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:24px 0 14px}
.cartao{background:var(--sup);border-radius:18px;padding:20px;margin-top:16px;min-width:0}.cartao>h3{margin-bottom:14px}.topo-c{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.com-ico{display:flex;gap:8px}
.duas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px;margin-top:16px}.duas>.cartao{margin-top:0}
.numeros{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));margin-top:16px;background:var(--sup);border-radius:22px;overflow:hidden}
.num{padding:18px 20px;min-width:0;display:flex;flex-direction:column;gap:4px;box-shadow:-1px 0 0 var(--linha),0 -1px 0 var(--linha)}.num .r{display:flex;align-items:center;gap:8px;color:var(--apagado);font-size:15px;font-weight:500;line-height:1.25}.num b{font:900 clamp(28px,3vw,38px)/1.1 var(--ft);letter-spacing:-.03em}
.delta{display:flex;align-items:center;gap:5px;font-size:14px;line-height:1.3;color:var(--apagado)}.delta .ico{width:16px;height:16px}.sobe .ico,.t-ok{color:var(--ok)}.cai .ico,.t-erro{color:var(--erro)}.t-atencao{color:var(--alerta)}
.alerta{border-radius:14px;border:1px solid var(--linha);background:var(--sup);margin-top:12px}.alerta summary{display:flex;gap:10px;align-items:center;cursor:pointer;min-height:48px;padding:8px 16px;font-weight:600;list-style:none}.alerta summary::-webkit-details-marker{display:none}.alerta summary small{margin-left:auto;text-decoration:underline;white-space:nowrap}.alerta ul{margin:0;padding:4px 18px 16px;list-style:none;display:grid;gap:8px}.alerta li{display:flex;gap:10px;font-size:15px}
.slots{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.slot{background:var(--sup);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;min-width:0}.slot.proximo{border-color:var(--canal);box-shadow:0 0 0 3px var(--canal)}
.horario{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.horario b{font:900 26px/1 var(--ft)}.horario span{font-size:14px;color:var(--apagado)}.horario em{font-style:normal;font-weight:700;font-size:14px;color:var(--canal);width:100%}h4{font:700 17px/1.25 var(--fx)}.slot p{margin:0}.slot .capa{aspect-ratio:4/5;order:-1;margin:-14px -14px 0;border-radius:18px 18px 0 0}
.capa{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;--c1:#331e57;--c2:#7a4fc4;background:linear-gradient(150deg,var(--c2),var(--c1));display:grid;place-items:center}.capa img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}.emo{font-size:clamp(44px,5vw,64px);line-height:1;filter:drop-shadow(0 6px 14px #0007)}
.f-novela{--c1:#4a1230;--c2:#c2417f}.f-leo{--c1:#0c3b34;--c2:#1fa37f}.f-cidade{--c1:#2b1260;--c2:#7c4dea}.f-suspense{--c1:#1a0710;--c2:#7a1d2c}.f-solta{--c1:#102c5c;--c2:#2f74d0}.f-maratona{--c1:#4b2506;--c2:#c46a1b}.f-longa{--c1:#0c3b34;--c2:#2aa36b}.f-corte{--c1:#173a52;--c2:#2b8ca8}.f-youtube{--c1:#3d0f14;--c2:#a12a30}.f-tiktok{--c1:#0b1420;--c2:#25566b}.f-instagram{--c1:#43155c;--c2:#c04a78}
.capa>b{position:absolute;z-index:2;display:flex;align-items:center;gap:6px;background:#170b2be6;color:#fff;border-radius:9px;padding:4px 10px;font-size:14px;line-height:1.4}.capa>b .ico{width:16px;height:16px}.hora{left:8px;bottom:8px}.capa .hora,.pos{font-family:var(--ft)}.pos{left:8px;top:8px}.tot{right:8px;bottom:8px}
.selos{display:flex;flex-direction:column;gap:6px;margin-top:auto}.selo{display:flex;align-items:center;gap:8px;min-height:38px;padding:0 10px;border-radius:10px;background:var(--sup2);color:var(--texto);font-size:14px;font-weight:600;text-decoration:none}a.selo:hover{background:#43286f}.selo .ico{width:18px;height:18px}.selo.ok .s{color:var(--ok)}.selo .motivo{display:block;font-weight:400;font-size:12px;line-height:1.35;color:var(--apagado);padding:2px 0 6px}.selo.erro{align-items:flex-start;padding-top:8px}.detalhe{margin-top:8px;font-size:13px;color:var(--apagado)}.detalhe summary{cursor:pointer;color:var(--canal);font-weight:600;min-height:32px;display:flex;align-items:center}.detalhe .player{display:block;width:100%;max-width:300px;aspect-ratio:9/16;margin:8px auto 4px;border-radius:12px;background:#000}.pend{list-style:none;margin:0;padding:0;display:grid;gap:10px}.pend li{background:var(--sup2);border-radius:12px;padding:12px 14px}.pend b{display:block;color:var(--texto)}.pend .prazo{float:right;font-size:13px;font-weight:700}.pend small{display:block;margin-top:4px;color:var(--apagado)}.tudo-l{list-style:none;margin:0;padding:0;display:grid;gap:8px}.tudo-l li{display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:start;background:var(--sup2);border-radius:12px;padding:10px 12px}.tudo-l .hora{font-weight:800}.tudo-l .sel{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.tudo-l .sel .selo{min-height:30px;font-size:13px}.prox{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.detalhe dl{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin:6px 0 0}.detalhe dt{color:var(--apagado)}.detalhe dd{margin:0;color:var(--texto);overflow-wrap:anywhere}.selo.hora .s{color:var(--canal)}.selo.erro .s{color:var(--erro)}.selo.pausa .s{color:var(--alerta)}.selo.nada{color:var(--apagado);background:none}td .selo{display:inline-flex}
.seg{display:inline-flex;background:var(--noite);border:1px solid var(--linha);border-radius:12px;padding:3px}.seg button{min-height:42px;padding:0 14px;border:0;border-radius:9px;background:none;color:var(--texto);font:600 15px var(--fx);cursor:pointer}.seg button[aria-pressed=true]{background:var(--canal);color:var(--tinta);font-weight:700}
.duelo .lados{display:grid;grid-template-columns:1fr 1fr;gap:12px}.duelo .lados>div{display:flex;gap:12px;background:var(--sup2);border:1px solid transparent;border-radius:14px;padding:14px;min-width:0}.duelo .lados span{display:block;color:var(--apagado);font-size:15px}.duelo em{display:flex;align-items:center;gap:6px;font-style:normal;font-weight:700;font-size:14px;margin-top:4px}.duelo em .ico{width:16px;height:16px;color:var(--ok)}
.letra{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font:900 24px var(--ft);color:var(--tinta);flex:none}.lado-A .letra{background:var(--a)}.lado-B .letra{background:var(--b)}.duelo .lado-A.ganhou{border-color:var(--a);box-shadow:0 0 26px rgba(51,140,237,.3)}.duelo .lado-B.ganhou{border-color:var(--b);box-shadow:0 0 26px rgba(231,102,36,.3)}
.divide{display:flex;gap:2px;height:16px;margin-top:12px}.divide i{display:block;min-width:4px}.divide .a{background:var(--a)}.divide .b{background:var(--b)}.divide i:first-child{border-radius:4px 0 0 4px}.divide i:last-child{border-radius:0 4px 4px 0}.divide i:only-child{border-radius:4px}.grande .letra{width:60px;height:60px;font-size:34px}.grande .lados b{font:900 22px var(--ft)}.grande .divide{height:24px}.placar+.placar{margin-top:24px}.placar p{margin:0 0 8px}
.lista{list-style:none;margin:0;padding:0}.lista li{display:flex;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--linha)}.lista li:first-child{border:0;padding-top:0}.lista small{display:block}.lista li a:not(.selo){color:var(--texto);font-weight:600}.vezes{font:900 20px var(--ft);width:66px;flex:none}.cresce{flex:1}
.barras{list-style:none;margin:0;padding:0;display:grid;gap:14px}.barras .l{display:flex;justify-content:space-between;gap:12px;font-size:15px}.barras .l span{overflow-wrap:anywhere}.trilho{height:12px;margin-top:5px}.trilho i{display:block;height:100%;min-width:2px;background:var(--canal);border-radius:0 4px 4px 0}
.barra{height:12px;background:var(--sup2);border-radius:99px;overflow:hidden;margin:8px 0 4px}.barra i{display:block;height:100%;min-width:3px;background:var(--canal);border-radius:99px}.metas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px 28px}.metas b{font:900 24px var(--ft)}.metas .l{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.txt{display:flex;flex-direction:column;gap:6px;min-width:0}.txt h4,.ideias h4,.chances h4{overflow-wrap:anywhere}.txt p{margin:0}.txt a:not(.mini,.chance){color:var(--texto);text-decoration:none}.txt a:not(.mini,.chance):hover{text-decoration:underline}.claro{color:var(--texto)}
.chance,.estado{display:inline-flex;align-items:center;gap:6px;font-size:14px;text-decoration:none;min-height:28px}.chance span,.estado span{color:var(--texto)}.chance .ico,.estado .ico{width:17px;height:17px}.t-nada{color:var(--apagado)}
.mini{display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:0 10px;border-radius:9px;background:var(--sup2);color:var(--texto);font-size:14px;font-weight:600;text-decoration:none}a.mini:hover{background:#43286f}.mini .ico{width:17px;height:17px}.minis{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto}
.bt-l{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--linha);border-radius:12px;background:var(--sup);color:var(--texto);font-weight:600;text-decoration:none}.bt-l .ico{color:var(--ok)}.bt.mais{width:auto;display:block;margin-inline:auto}
.filtros{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:16px 0}
.faixa{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}.faixa button,.pulos button{background:var(--sup);border:1px solid var(--linha);color:var(--texto);font:600 15px var(--fx);cursor:pointer;border-radius:14px}.faixa button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;min-width:0}.faixa b{font:900 26px/1.1 var(--ft)}.faixa span{font-size:14px;font-weight:500;color:var(--apagado)}.faixa button:disabled{background:none;border-style:dashed;cursor:default}.faixa button:disabled b{color:var(--apagado)}.faixa button:not(:disabled):hover,.pulos button:hover{border-color:var(--canal)}.faixa button:first-child{border-color:var(--canal)}
.ag-dia{display:grid;grid-template-columns:96px minmax(0,1fr);gap:18px;padding:22px 0;border-bottom:1px solid var(--linha);scroll-margin-top:10px}.ag-dia:focus,[id^=fu-]:focus{outline:0}.ag-data{display:flex;flex-direction:column}.ag-data b{font:900 46px/1 var(--ft);letter-spacing:-.04em}.ag-data span{font-weight:700}
.ag-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:14px}.ev,.vid,.viral{display:flex;flex-direction:column;background:var(--sup);border-radius:16px;overflow:hidden;min-width:0}.ev .capa,.vid .capa,.viral .capa{border-radius:0}.ev .txt,.vid .txt,.viral .txt{padding:12px 14px 14px;flex:1}.ev .capa .hora{font-size:20px}
.redinhas{display:flex;gap:14px;margin-top:auto;padding-top:6px}.redinhas>span{display:flex;align-items:center;gap:4px}.redinhas .ico{width:20px;height:20px;color:var(--texto)}.redinhas .ico.p{width:15px;height:15px;color:inherit;stroke-width:3}
.vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:14px}.vid .capa{aspect-ratio:4/5}.virais{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:14px}
.conta .ponto{display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--c);margin-right:10px}.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.trio b{display:block;font:900 clamp(22px,2.4vw,30px)/1.2 var(--ft)}.trio span{color:var(--apagado);font-size:14px;line-height:1.3;display:block}
.pulos{display:flex;flex-wrap:wrap;gap:8px}.pulos button{min-height:44px;padding:0 16px}[id^=fu-]{scroll-margin-top:12px}
.passos{list-style:none;margin:0 0 18px;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:26px}.passos li{position:relative;background:var(--sup2);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:4px}.passos li+li::before{content:"";position:absolute;left:-19px;top:50%;width:10px;height:10px;border:solid var(--apagado);border-width:2px 2px 0 0;transform:translateY(-50%) rotate(45deg)}.passos b{font:900 clamp(26px,2.8vw,38px)/1.1 var(--ft);letter-spacing:-.03em}.passos span{color:var(--apagado);font-size:15px;line-height:1.3}.passos .ico{color:var(--canal)}
.chances{list-style:none;margin:0 0 14px;padding:0}.chances li{display:flex;gap:18px;padding:14px 0;border-top:1px solid var(--linha)}.chances li:first-child{border:0;padding-top:0}.pc{display:flex;align-items:center;gap:6px;width:104px;flex:none}.pc b{font:900 32px/1 var(--ft);letter-spacing:-.04em}.regua{position:relative;height:10px;background:var(--sup2);border-radius:4px;margin:8px 0 6px}.regua i{display:block;height:100%;background:var(--canal);border-radius:0 4px 4px 0}.regua u{position:absolute;top:-4px;width:2px;height:18px;background:#fff}
.teste{display:flex;flex-direction:column}.teste .topo-c{margin-bottom:6px}.teste h3{margin:0}.teste .barras{margin-bottom:14px}.veredicto{margin:auto 0 0;padding:12px 14px;background:var(--sup2);border-radius:12px;font-size:15px}
.linha-t{list-style:none;margin:0 0 14px;padding:0}.linha-t li{display:grid;grid-template-columns:58px minmax(0,1fr);gap:40px;padding-bottom:20px;position:relative}.linha-t li::before{content:"";position:absolute;left:70px;top:6px;width:12px;height:12px;border-radius:50%;background:var(--canal);box-shadow:0 0 0 4px var(--sup);z-index:1}.linha-t li:not(:last-child)::after{content:"";position:absolute;left:75px;top:8px;bottom:-6px;width:2px;background:var(--linha)}.linha-t time{font:800 16px var(--ft);padding-top:1px}.linha-t p{margin:2px 0 4px;color:var(--apagado)}
.diario .mb{height:10px;min-width:120px;margin:3px 0}.diario .mb i{display:block;height:100%;background:var(--canal);border-radius:0 4px 4px 0}.diario th:first-child{min-width:90px}
.fontes{display:flex;flex-wrap:wrap;gap:10px}.fontes>span{display:flex;align-items:center;gap:10px;background:var(--sup);border:1px solid var(--linha);border-radius:12px;padding:8px 14px}.fontes small{display:block}
.ideias{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}.ideias .cartao{margin:0;border-color:var(--canal);display:flex;flex-direction:column;gap:8px;align-items:flex-start}.ideias p{margin:0}.ideias .mini{margin-top:auto;padding-block:6px}.ideias h4{font-size:18px}
.xis b{font:900 28px/1 var(--ft);letter-spacing:-.03em}.xis{color:var(--apagado);font-size:14px}
.graf{position:relative;height:260px}.graf.baixo{height:180px}.graf.alto{height:330px}.graf svg{display:block;width:100%;height:100%;border-radius:8px}.graf text{font:13px var(--fx);fill:var(--apagado)}.graf .forte{fill:var(--texto);font-weight:700}.graf .eixo{stroke:var(--linha)}
.dica{position:absolute;left:0;top:0;pointer-events:none;background:#fff;color:var(--tinta);border-radius:10px;padding:8px 12px;font-size:14px;line-height:1.35;width:max-content;max-width:230px;box-shadow:0 8px 30px #0008;z-index:5;visibility:hidden}.dica b{display:block;font-size:16px}
.leg{display:flex;gap:18px;flex-wrap:wrap;font-size:14px;color:var(--apagado)}.leg span{display:flex;align-items:center;gap:7px}.leg i{width:12px;height:12px;border-radius:50%}
.tab summary{cursor:pointer;min-height:44px;padding-top:10px;color:var(--apagado);font-size:15px}
.rolar{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}th,td{padding:11px 12px;border-bottom:1px solid var(--linha);text-align:right;white-space:nowrap}thead th{color:var(--apagado);font-weight:600;font-size:14px}th:first-child{text-align:left;white-space:normal;min-width:240px;font-weight:500}th.esq,td.esq{text-align:left}td.esq{white-space:normal;min-width:170px}tbody a:not(.selo){color:var(--texto)}tbody tr:hover{background:var(--sup2)}
thead button{all:unset;cursor:pointer;min-height:32px;line-height:32px}thead button:focus-visible{outline:3px solid #fff}thead [aria-sort] button{color:var(--texto)}
.cal{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:14px}.dia{background:var(--sup);border:1px solid var(--linha);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}
.coment{margin:0;padding:0;list-style:none;display:grid;gap:10px}.coment li{background:var(--sup2);border-radius:4px 16px 16px 16px;padding:12px 14px;display:flex;justify-content:space-between;gap:12px;overflow-wrap:anywhere}.coment small{white-space:nowrap;display:flex;gap:6px;align-items:center}.coment .ico{width:16px;height:16px}
ul.dicas{margin:0;padding-left:20px;display:grid;gap:8px}.vazio{color:var(--apagado);border:1px dashed var(--linha);border-radius:14px;padding:18px}
.atalhos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;margin-top:16px}.atalhos a{display:flex;align-items:center;gap:12px;min-height:60px;padding:0 18px;border-radius:16px;background:var(--sup2);border:1px solid var(--linha);color:var(--texto);font-weight:700;text-decoration:none}.atalhos a:hover{border-color:var(--canal)}.atalhos .ico{color:var(--canal);width:26px;height:26px}
.grade{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,400px);gap:24px;align-items:start}label{display:block;font-size:15px;font-weight:600;margin:14px 0 6px}
input,select,textarea{width:100%;background:var(--noite);color:var(--texto);border:1px solid #8468ad;border-radius:12px;padding:12px;min-height:48px;font:inherit}textarea{min-height:110px}#busca{max-width:280px}.filtros select{width:auto}
.bt{background:var(--canal);color:var(--tinta);border:0;border-radius:12px;min-height:50px;padding:0 20px;font:700 16px var(--fx);cursor:pointer;width:100%;margin-top:16px}.bt:hover{filter:brightness(1.1)}.bt:disabled{opacity:.5}.votos{display:flex;gap:10px;flex-wrap:wrap}.voto{width:auto;margin:0;background:var(--sup2);border:1px solid var(--canal)}
.placar{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;margin-top:16px}.placar a{display:flex;flex-direction:column;gap:2px;padding:18px 20px;border-radius:18px;background:var(--sup);color:var(--texto);text-decoration:none;font-size:15px}.placar a:hover{background:var(--sup2)}.placar .n{color:var(--c);font-weight:700}.placar b{font:900 38px/1.1 var(--ft)}
.conversa{list-style:none;margin:0;padding:0;display:grid;gap:18px;max-height:720px;overflow-y:auto}.conversa li{display:grid;gap:8px}.eu,.ele{max-width:88%;padding:12px 16px;overflow-wrap:anywhere}.eu small,.ele small{display:block;font-weight:700}.eu{justify-self:end;background:var(--sup2);border-radius:18px 18px 4px 18px}.ele{justify-self:start;background:var(--texto);color:var(--tinta);border-radius:18px 18px 18px 4px}.ele small{color:#5b4579}.ele.espera{background:none;border:1px dashed var(--linha);color:var(--apagado);display:flex;gap:8px;align-items:center}
.licao summary{cursor:pointer;font:800 19px var(--ft);color:var(--c);min-height:32px}.tres{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:20px;margin-top:14px}.tres ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:14px}.tres small{display:block}.ideias details{width:100%}.ideias summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;text-decoration:underline;text-underline-offset:3px}.ideias details p{margin-bottom:8px}.quero{margin-top:auto}.leitura h4{margin:6px 0 10px}.leitura p{margin:0 0 10px}
.aviso{font-size:15px;margin-top:10px;min-height:22px}.refs{display:grid;gap:10px}.ref{border:1px solid var(--linha);background:var(--sup);border-radius:14px;padding:14px;overflow-wrap:anywhere}
.entrar{max-width:430px;margin:12vh auto 0}.entrar .marca{font-size:40px;padding:0 0 20px}.entrar .cartao{padding:26px}
@media(max-width:1180px){.slots{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:900px){.grade{grid-template-columns:minmax(0,1fr)}.menu{display:none}main,.topo{margin-left:0}main{padding-bottom:110px}.topo{padding-top:14px}.canais{width:100%}.canais a{flex:1;justify-content:center;padding:0 8px;font-size:15px}.redes{margin:0;width:100%}.redes a{flex:1;justify-content:center;padding:0 6px}
.embaixo{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;inset:auto 0 0;z-index:30;background:#1d1035;border-top:1px solid var(--linha);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}.embaixo a,.embaixo button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;border:0;border-radius:12px;background:none;color:var(--apagado);font:600 13px var(--fx);text-decoration:none;cursor:pointer}.embaixo [aria-current=page]{color:var(--tinta);background:var(--canal)}
.folha[open]{display:block;width:100%;max-width:none;margin:auto 0 0;border:0;border-top:1px solid var(--linha);border-radius:24px 24px 0 0;background:var(--sup);color:var(--texto);padding:20px 16px calc(24px + env(safe-area-inset-bottom))}.folha::backdrop{background:#000a}.folha div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.folha a{display:flex;align-items:center;gap:12px;min-height:56px;padding:0 14px;border-radius:14px;background:var(--sup2);color:var(--texto);font-weight:600;text-decoration:none}}
@media(max-width:560px){.slots{grid-template-columns:minmax(0,1fr)}.numeros{grid-template-columns:1fr 1fr}.num{padding:14px}.num .r .ico{display:none}.cartao{padding:16px}.duelo .lados{grid-template-columns:1fr}.graf{height:230px}#busca{max-width:none}
.faixa,.pulos{scrollbar-width:none}.faixa{grid-template-columns:repeat(7,64px);overflow-x:auto;margin-inline:-16px;padding:4px 16px}.faixa span{font-size:13px}.ag-dia{grid-template-columns:minmax(0,1fr);gap:12px}.ag-data{flex-direction:row;align-items:baseline;gap:10px}.ag-data b{font-size:34px}
.ev{flex-direction:row}.ev .capa{width:112px;flex:none;aspect-ratio:auto;min-height:130px}.ev .emo{font-size:42px}.ev .capa .hora{font-size:17px}.vids{grid-template-columns:1fr 1fr;gap:10px}.vid .txt{padding:10px}.vid h4{font-size:15px}.virais{grid-template-columns:minmax(0,1fr)}
.passos{grid-template-columns:minmax(0,1fr);gap:22px}.passos li{flex-direction:row;align-items:center;gap:12px;padding:12px 16px}.passos li+li::before{left:50%;top:-17px;transform:rotate(135deg)}.passos b{min-width:84px}.pulos{flex-wrap:nowrap;overflow-x:auto;margin-inline:-16px;padding:4px 16px}.pulos button{white-space:nowrap}
.chances li{gap:8px}.pc{width:84px}.pc b{font-size:26px}.linha-t li{grid-template-columns:46px minmax(0,1fr);gap:36px}.linha-t li::before{left:54px}.linha-t li:not(:last-child)::after{left:59px}.filtros>*{flex:1 1 auto}.filtros .seg button{flex:1;padding:0 8px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
/* palco: a cor do canal toma o topo do Início, com os próximos vídeos em leque */
.palco{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:24px;margin-top:14px;background:var(--canal);color:var(--tinta);border-radius:30px;padding:clamp(20px,3vw,38px);overflow:hidden}
.palco h2{font-size:clamp(38px,6vw,76px);line-height:.98;letter-spacing:-.03em}.palco p{margin:0;max-width:46ch;font-weight:500}.palco .seguir{margin:18px 0 14px;font-size:clamp(18px,1.9vw,23px);line-height:1.3;font-weight:700}.palco .seguir span{display:block;font-size:16px;font-weight:600}
.leque{display:flex;padding:6px 12px 6px 0}.leque .capa{width:clamp(104px,11vw,156px);aspect-ratio:9/14;border-radius:16px;box-shadow:0 0 0 4px var(--tinta);transform:rotate(-5deg);z-index:3}.leque .capa+.capa{margin-left:-46px;transform:translateY(10px) rotate(3deg);z-index:2}.leque .capa+.capa+.capa{transform:translateY(24px) rotate(10deg);z-index:1}
/* régua do dia: uma faixa por canal, das 6h às 23h, com a linha do agora */
.regua-dia{display:grid;grid-template-columns:150px minmax(0,1fr);background:var(--sup);border-radius:22px;padding:18px 26px 14px 20px;row-gap:10px}.regua-dia .nome{align-self:center;font:400 17px/1.15 var(--ft);color:var(--c);text-decoration:none}
.regua-dia .pista{position:relative;height:92px;border-radius:14px;background:var(--sup2)}.regua-dia .pista::before{content:"";position:absolute;inset:0 auto 0 0;width:var(--agora);background:color-mix(in srgb,var(--c) 20%,transparent);border-right:3px solid var(--texto);border-radius:14px 0 0 14px}
.passa{position:absolute;top:8px;translate:-50% 0;width:58px;height:76px;text-decoration:none;border-radius:11px}.passa .capa{height:100%;aspect-ratio:auto;border-radius:11px;box-shadow:0 0 0 2px var(--c)}.passa .emo{font-size:28px;margin-bottom:16px}.passa .capa>b{left:0;right:0;bottom:0;border-radius:0;justify-content:center;padding:1px 2px;font-size:13px;background:var(--c);color:var(--tinta)}.passa.erro .capa{box-shadow:0 0 0 3px var(--erro)}.passa.erro .capa>b{background:var(--erro)}.passa.hora .capa{box-shadow:0 0 0 2px var(--apagado)}.passa.hora .capa>b{background:var(--apagado)}
.regua-dia .horas{grid-column:2;position:relative;height:20px;font-size:13px;color:var(--apagado)}.horas span{position:absolute;translate:-50% 0}.horas .ja{color:var(--texto);font-weight:800;background:var(--sup);padding:0 6px}
.pend{grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))}.tudo-l li{grid-template-columns:62px 1fr;padding:0;background:none;gap:14px}.tudo-l li+li{border-top:1px solid var(--linha);padding-top:12px}.tudo-l .capa{aspect-ratio:4/5;border-radius:10px}.tudo-l .emo{font-size:28px}.tudo-l .capa>b{left:0;right:0;bottom:0;border-radius:0;justify-content:center;padding:1px}.tudo-l{gap:12px}
@media(max-width:700px){.palco{grid-template-columns:minmax(0,1fr);border-radius:24px}.leque{padding:0 0 26px 8px}.leque .capa{width:96px}.regua-dia{grid-template-columns:minmax(0,1fr);padding:16px 24px 12px;row-gap:6px}.regua-dia .horas{grid-column:1}.regua-dia .nome{padding-top:6px}.regua-dia .pista{height:64px}.passa{width:34px;height:50px;top:7px}.passa .emo{font-size:18px}.passa .capa>b{font-size:12px}}
.viral .capa{aspect-ratio:4/5}.viral .bt,.ideias .bt{margin-top:auto}.virou{display:flex;gap:8px;background:var(--sup2);border-radius:10px;padding:10px 12px;font-size:15px}.virou .ico{color:var(--ok)}.raiox summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;text-decoration:underline;text-underline-offset:3px}.raiox dl{margin:0 0 10px;font-size:15px}.raiox dt{font-weight:700;color:var(--canal);margin-top:8px}.raiox dd{margin:0}
.par{display:grid;grid-template-columns:1fr 1fr;gap:12px}td form{margin:0}td button.mini{border:0;cursor:pointer;font-family:var(--fx)}.ideias .trio{width:100%}.ideias .lista{width:100%}.ideias .trio b{font-size:24px}
.resumo-s{background:var(--canal);color:var(--tinta);border-radius:24px;padding:clamp(18px,3vw,32px)}.resumo-s p{margin:0;font:400 clamp(20px,2.4vw,30px)/1.25 var(--ft);max-width:46ch;text-wrap:balance}
.toca{display:block;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer}.toca .capa{pointer-events:none}.capa>b.play{left:50%;top:50%;translate:-50% -50%;width:56px;height:56px;border-radius:50%;justify-content:center;padding:0;background:var(--canal);color:var(--tinta)}.capa>b.play .ico{width:26px;height:26px}.toca:focus-visible .capa{outline:3px solid #fff;outline-offset:-3px}
.tela-v{border:0;border-radius:22px;background:var(--sup);color:var(--texto);padding:14px;width:min(94vw,420px)}.tela-v.largo{width:min(94vw,960px)}.tela-v::backdrop{background:#000c}.tela-v .quadro{aspect-ratio:9/16;max-height:74vh;margin:0 auto 12px;border-radius:14px;overflow:hidden;background:#000}.tela-v.largo .quadro{aspect-ratio:16/9}.tela-v iframe{width:100%;height:100%;border:0}.tela-v form{margin:0 0 0 auto}.tela-v .bt{margin:0;min-height:44px}
.aula{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:20px 32px;padding:28px 0;border-top:1px solid var(--linha)}.aula h3{font:400 28px/1.1 var(--ft);color:var(--c);margin-bottom:10px}.aula header p{margin:0 0 14px}.regras{list-style:none;margin:0;padding:0;display:grid;gap:12px;align-content:start;font-size:17px;line-height:1.4}.regras li{display:flex;gap:12px}.regras .ico{color:var(--c);flex:none;margin-top:1px}.tira{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,190px));gap:14px}.tira .capa,#vrs .capa{aspect-ratio:4/5}
.filtros .seg{flex-wrap:wrap}.filtros [data-vg]{white-space:nowrap}#vr-perfis{margin:36px 0 4px}#vrp section{padding:18px 0;border-top:1px solid var(--linha)}#vrp h4{margin:0 0 10px;font-size:18px}#vrp ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:4px 20px}#vrp a{display:flex;gap:10px;align-items:center;min-height:52px;color:var(--texto);text-decoration:none}#vrp a:hover b{text-decoration:underline}#vrp span{min-width:0;overflow-wrap:anywhere}#vrp small{display:block}
@media(max-width:700px){.aula{grid-template-columns:minmax(0,1fr)}.tira{grid-template-columns:1fr 1fr}}
</style>
</head>
<body style="--canal:<?= $C['cor'] ?>">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<?php foreach ([
  'casa' => '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', 'voto' => '<path d="M4 4h16v12H9l-5 4z"/><path d="m9 10 2 2 4-4"/>', 'agenda' => '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'youtube' => '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>', 'instagram' => '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>', 'tiktok' => '<path d="M14 3v11.5a4 4 0 1 1-4-4M14 3c.4 3 2.4 5 5.5 5.2"/>',
  'funil' => '<path d="M3 4h18l-7 9v7l-4-2v-5z"/>', 'grafico' => '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 'radar' => '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m12 12 6-6"/>', 'ideia' => '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  'saco' => '<path d="M5 8h14l1 13H4z"/><path d="M9 8a3 3 0 0 1 6 0"/>', 'mais' => '<path d="M4 6h16M4 12h16M4 18h16"/>', 'sair' => '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>', 'play' => '<path d="m8 5 11 7-11 7z"/>', 'gente' => '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4.5a4 4 0 0 1 0 7M22 21c0-3-1.5-5-4-5.7"/>', 'olho' => '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 'curtir' => '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14.500 12 20 12 20z"/>',
  'sobe' => '<path d="M12 19V5M6 11l6-6 6 6"/>', 'cai' => '<path d="M12 5v14M6 13l6 6 6-6"/>', 's-ok' => '<path d="m5 12 5 5 9-10"/>', 's-hora' => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 's-erro' => '<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>', 's-pausa' => '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>', 's-nada' => '<path d="M6 12h12"/>',
] as $k => $p): ?><symbol id="i-<?= $k ?>" viewBox="0 0 24 24"><?= $p ?></symbol><?php endforeach; ?>
</defs></svg>

<?php if (!$dono): ?>
<main style="margin:0 auto">
  <div class="entrar">
    <h1 class="marca">Estúdio <b>Bueno</b></h1>
    <div class="cartao">
      <h3>Entrar</h3>
      <p class="sub"><?= $temSenha ? 'Os números dos canais ficam só pra você.' : 'Primeiro acesso: crie a senha do estúdio (só você vai usar).' ?></p>
      <form method="post">
        <label for="senha"><?= $temSenha ? 'Senha do estúdio' : 'Crie uma senha (mínimo 6 caracteres)' ?></label>
        <input id="senha" name="senha" type="password" required autocomplete="<?= $temSenha ? 'current-password' : 'new-password' ?>">
        <button class="bt" type="submit"><?= $temSenha ? 'Entrar' : 'Criar senha e entrar' ?></button>
        <p class="ap">Este aparelho fica conectado por 30 dias.</p>
        <div class="aviso t-erro" role="alert"><?= $h($erro ?? '') ?></div>
      </form>
    </div>
  </div>
</main>
<?php else: ?>
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<nav class="menu" aria-label="Menu principal">
  <h1 class="marca">Estúdio <b>Bueno</b><small>Seus canais no automático</small></h1>
  <?php foreach ($MENU as $g => $its): ?><div class="grupo"><?= $g ?></div><?php foreach ($its as $id => [$rot, $ic]): ?><a href="#<?= $id ?>" data-aba="<?= $id ?>"><?= $ico($ic) . $rot ?></a><?php endforeach; endforeach; ?>
  <div class="fim"><a href="?sair=1"><?= $ico('sair') ?>Sair</a></div>
</nav>
<nav class="embaixo" aria-label="Menu rápido">
  <?php foreach (['tudo' => ['Hoje', 's-hora'], 'geral' => ['Início', 'casa'], 'calendario' => ['Agenda', 'agenda'], 'viral' => ['Viral', 'ideia']] as $id => [$rot, $ic]): ?><a href="#<?= $id ?>" data-aba="<?= $id ?>"><?= $ico($ic) . $rot ?></a><?php endforeach; ?>
  <button type="button" id="abre-mais" aria-haspopup="dialog"><?= $ico('mais') ?>Mais</button>
</nav>
<dialog class="folha" id="folha" aria-label="Todas as telas"><h3>Todas as telas</h3><div><?php foreach ($MENU as $its) foreach ($its as $id => [$rot, $ic]): ?><a href="#<?= $id ?>" data-aba="<?= $id ?>"><?= $ico($ic) . $rot ?></a><?php endforeach; ?><a href="?sair=1"><?= $ico('sair') ?>Sair</a></div><form method="dialog"><button class="bt">Fechar</button></form></dialog>

<header class="topo">
  <nav class="canais" aria-label="Escolher o canal"><?php foreach ($CANAIS as $k => $c): ?><a href="?canal=<?= $k ?>" style="--c:<?= $c['cor'] ?>" <?= $k === $cn ? 'aria-current="true"' : '' ?>><?= $h($c['nome']) ?></a><?php endforeach; ?></nav>
  <div class="redes" role="group" aria-label="Abrir o perfil em cada rede">
    <a href="<?= $h($C['yt']) ?>" target="_blank" rel="noopener"><?= $ico('youtube') ?>YouTube</a>
    <?php if ($C['tt']): ?><a href="<?= $h($C['tt']) ?>" target="_blank" rel="noopener"><?= $ico('tiktok') ?>TikTok</a>
    <a href="https://www.instagram.com/grana.com.nico/" target="_blank" rel="noopener"><?= $ico('instagram') ?>Instagram</a><?php endif; ?>
  </div>
</header>

<main id="conteudo" tabindex="-1">

<!-- HOJE EM TUDO -->
<?php
$PEND = $estado['pendentes'] ?? [];
$pendLista = function () use ($PEND, $h, $estado) {
  $o = '<ul class="pend">';
  foreach ($PEND as $p) { $dias = !empty($p['ate']) ? (int)ceil((strtotime($p['ate'] . ' 23:59') - time()) / 86400) : null;
    $o .= '<li>' . ($dias !== null ? '<span class="prazo ' . ($dias <= 7 ? 't-erro' : ($dias <= 20 ? 't-atencao' : 't-ok')) . '">' . ($dias < 0 ? 'venceu' : ($dias === 0 ? 'vence hoje' : 'faltam ' . $dias . ' dias')) . '</span>' : '') . '<b>' . $h($p['o_que'] ?? '') . '</b>' . $h($p['por_que'] ?? '') . (!empty($p['como']) ? '<small>Como: ' . $h($p['como']) . '</small>' : '') . '</li>'; }
  foreach ($estado['saude']['itens'] ?? [] as $it) if (empty($it['ok']) && !preg_match('/ElevenLabs/i', $it['nome'] ?? '')) $o .= '<li><b>' . $h($it['nome'] ?? '') . '</b>' . $h($it['detalhe'] ?? '') . '<small>O sistema avisou sozinho. Me chame que eu vejo.</small></li>';
  return $o === '<ul class="pend">' ? '<div class="vazio">Nada pra você fazer agora.</div>' : $o . '</ul>';
};
?>
<section class="aba" id="aba-tudo" aria-labelledby="t-tudo">
  <div class="cab"><div><h2 id="t-tudo">Hoje em tudo</h2><p class="sub">Todos os canais numa tela só: o que sai hoje, <?= $h(date('d/m')) ?>, e o que depende de você.</p></div></div>
  <?php $pos = fn($hm) => round(max(0, min(100, ((int)substr($hm, 0, 2) * 60 + (int)substr($hm, 3, 2) - 360) / 10.2)), 2); $agora = $pos(date('H:i')); ?>
  <div class="regua-dia" style="--agora:<?= $agora ?>%">
  <?php foreach ($CANAIS as $k => $c): ?><a class="nome" style="--c:<?= $c['cor'] ?>" href="?canal=<?= $k ?>#geral"><?= $h($c['nome']) ?></a><div class="pista" style="--c:<?= $c['cor'] ?>"><?php foreach (($k === 'lendas' ? $estado['dias'] ?? [] : $estado[$k]['dias'] ?? []) as $d): if (($d['data'] ?? '') !== $hoje || !preg_match('/^\d\d:\d\d$/', $d['hora'] ?? '')) continue; $sit = $d['situacao'] ?? ''; ?><a class="passa <?= $sit === 'publicado' ? 'ok' : (preg_match('/erro|não saiu|atrasado|apagado/', $sit) ? 'erro' : 'hora') ?>" style="left:<?= $pos($d['hora']) ?>%" href="?canal=<?= $k ?>#geral" title="<?= $h($d['lenda'] ?? '') ?>" aria-label="<?= $h($d['hora'] . ', ' . ($d['lenda'] ?? '') . ': ' . $sit) ?>"><?= $capa($d, '<b>' . $h(str_replace(':00', 'h', $d['hora'])) . '</b>') ?></a><?php endforeach; ?></div><?php endforeach; ?>
    <div class="horas" aria-hidden="true"><?php foreach ([6, 9, 12, 15, 18, 21] as $x): if (abs($pos(sprintf('%02d:00', $x)) - $agora) < 9) continue; ?><span style="left:<?= $pos(sprintf('%02d:00', $x)) ?>%"><?= $x ?>h</span><?php endforeach; ?><span class="ja" style="left:<?= max(5, min(95, $agora)) ?>%">agora</span></div></div>
  <div class="cartao"><h3 class="com-ico"><span class="t-atencao"><?= $ico('s-erro') ?></span>O que você precisa fazer (<?= count($PEND) ?>)</h3><?= $pendLista() ?></div>
  <div class="duas">
  <?php foreach ($CANAIS as $k => $c): $ld = array_values(array_filter($k === 'lendas' ? ($estado['dias'] ?? []) : ($estado[$k]['dias'] ?? []), fn($d) => ($d['data'] ?? '') === $hoje)); usort($ld, fn($a, $b) => strcmp($a['hora'] ?? '', $b['hora'] ?? '')); $am = count(array_filter($k === 'lendas' ? ($estado['dias'] ?? []) : ($estado[$k]['dias'] ?? []), fn($d) => ($d['data'] ?? '') === $amanha)); ?>
    <div class="cartao"><div class="topo-c"><h3 style="margin:0"><span style="color:<?= $c['cor'] ?>">●</span> <?= $h($c['nome']) ?></h3><a href="?canal=<?= $k ?>#geral">Abrir o canal</a></div>
      <?php if (!$ld): ?><div class="vazio">Nada sai hoje neste canal.</div><?php else: ?><ul class="tudo-l"><?php foreach ($ld as $d): ?><li><?= $capa($d, '<b>' . $h(str_replace(':00', 'h', $d['hora'] ?? '')) . '</b>') ?><span><b><?= $h($d['lenda'] ?? '') ?></b><br><small class="ap"><?= $h($d['formato'] ?? '') ?></small><span class="sel"><?= $selo($d, 'youtube') . ($k === 'juca' ? '' : $selo($d, 'tiktok') . $selo($d, 'instagram')) ?></span></span></li><?php endforeach; ?></ul><?php endif; ?>
      <p class="ap" style="margin-bottom:0">Amanhã: <?= $am ?> vídeo<?= $am === 1 ? '' : 's' ?> pronto<?= $am === 1 ? '' : 's' ?> na fila.</p></div>
  <?php endforeach; ?>
  <?php $prox = array_values(array_filter($SHOP['vitrine'] ?? [], fn($p) => ($p['uso'] ?? '') === 'próximo'))[0] ?? null; $pub = array_filter($SHOP['videos'] ?? [], fn($v) => ($v['status'] ?? '') === 'publicado'); usort($pub, fn($a, $b) => strcmp($b['quando'] ?? '', $a['quando'] ?? '')); $ult = $pub[0] ?? null; ?>
    <div class="cartao"><div class="topo-c"><h3 style="margin:0"><span style="color:#ff2d55">●</span> TikTok Shop</h3><a href="?canal=juca#shop">Abrir o Shop</a></div>
      <?php if ($prox): ?><p class="prox"><span>Próximo produto: <b><?= $h($prox['nome']) ?></b> (<?= $h($prox['preco'] ?? '') ?>)</span><a class="bt-l" href="<?= $h($prox['link'] ?? '') ?>" target="_blank" rel="noopener">Ver produto</a></p><?php endif; ?>
      <?php if ($ult): ?><p class="ap" style="margin-bottom:0">Último vídeo: <a href="<?= $h($ult['link_video'] ?? '') ?>" target="_blank" rel="noopener"><?= $h($ult['titulo'] ?? '') ?></a>, <?= $n($ult['views'] ?? 0) ?> views.</p><?php endif; ?>
      <p class="ap" style="margin-bottom:0">Sai 1 vídeo com produto por dia, perto das 11h.</p></div>
  </div>
</section>

<!-- INÍCIO -->
<section class="aba" id="aba-geral" aria-labelledby="t-geral">
  <?php $vem = array_values(array_filter($dias, fn($d) => preg_match('/^\d\d:\d\d$/', $d['hora'] ?? '') && strtotime($d['data'] . ' ' . $d['hora']) > time())); usort($vem, fn($a, $b) => strcmp($a['data'] . $a['hora'], $b['data'] . $b['hora'])); $v1 = $vem[0] ?? null; ?>
  <div class="palco"><div><h2 id="t-geral"><?= $h($C['nome']) ?></h2>
    <?php if ($v1): ?><p class="seguir"><span>A seguir, <?= $v1['data'] === $hoje ? 'hoje' : ($v1['data'] === $amanha ? 'amanhã' : $h(substr($br($v1['data']), 0, 5))) ?> às <?= $h(str_replace(':00', 'h', $v1['hora'])) ?></span><?= $h($v1['lenda'] ?? '') ?></p><?php else: ?><p class="seguir">Nenhum vídeo programado. Os próximos entram aqui sozinhos.</p><?php endif; ?>
    <p><?= !empty($M['atualizado']) ? 'Números de ' . $h(date('d/m \à\s H:i', strtotime($M['atualizado']))) : 'Aguardando a primeira coleta' ?>. Atualiza sozinho, sem o seu PC.</p></div>
    <?php if ($v1): ?><div class="leque" aria-hidden="true"><?php foreach (array_slice($vem, 0, 3) as $d) echo $capa($d); ?></div><?php endif; ?></div>
  <?php if ($SAU = $estado['saude'] ?? null): $st = $SAU['status'] ?? 'ok'; $ruins = array_values(array_filter($SAU['itens'] ?? [], fn($i) => empty($i['ok']))); ?>
  <details class="alerta" <?= $st === 'erro' ? 'open' : '' ?>><summary><span class="com-ico t-<?= $h($st) ?>"><?= $ico($st === 'ok' ? 's-ok' : 's-erro') ?></span><span><?= !$ruins ? 'Tudo funcionando' : $h(count($ruins) === 1 ? $ruins[0]['nome'] . ': ' . $ruins[0]['detalhe'] : count($ruins) . ' pontos pedem atenção') ?></span><small>ver tudo</small></summary>
    <ul><?php foreach ($SAU['itens'] ?? [] as $it): $c = !empty($it['ok']) ? 'ok' : (!empty($it['grave']) ? 'erro' : 'atencao'); ?><li><span class="t-<?= $c ?>"><?= $ico($c === 'ok' ? 's-ok' : 's-erro') ?></span><span><b><?= $h($it['nome'] ?? '') ?>:</b> <?= $h($it['detalhe'] ?? '') ?></span></li><?php endforeach; ?></ul></details>
  <?php endif; ?>
  <?php if ($PEND): ?><a class="alerta" style="display:flex;gap:10px;align-items:center;min-height:48px;padding:8px 16px;text-decoration:none;color:inherit" href="#tudo"><span class="t-atencao"><?= $ico('s-erro') ?></span><span><b><?= count($PEND) ?> coisa<?= count($PEND) === 1 ? '' : 's' ?> pra você fazer</b> (<?= $h(implode(', ', array_map(fn($x) => $x['o_que'], array_slice($PEND, 0, 2)))) ?><?= count($PEND) > 2 ? '…' : '' ?>)</span><small style="margin-left:auto">ver</small></a><?php endif; ?>

  <div class="numeros">
    <div class="num"><span class="r"><?= $ico('gente') ?>Inscritos no YouTube</span><b data-conta><?= $n($inscritos) ?></b><?php if ($sete): ?><span class="delta"><?= $mais($s7) ?> em 7 dias (antes: <?= $mais($sAntes) ?>)</span><?php endif; ?></div>
    <div class="num"><span class="r"><?= $ico('olho') ?>Views no YouTube em 7 dias</span><b data-conta><?= $n($v7) ?></b><?php if ($sete): ?><span class="delta <?= $vDif >= 0 ? 'sobe' : 'cai' ?>"><?= $ico($vDif >= 0 ? 'sobe' : 'cai') . $n(abs($vDif)) . ($vDif >= 0 ? ' a mais' : ' a menos') ?> que nos 7 dias antes</span><?php endif; ?></div>
    <?php if ($cn === 'juca'): ?><div class="num"><span class="r"><?= $ico('agenda') ?>Vídeos programados</span><b data-conta><?= count(array_filter($dias, fn($d) => ($d['situacao'] ?? '') === 'agendado')) ?></b><span class="delta">longos e cortes em pé</span></div><?php else: ?><div class="num"><span class="r"><?= $ico('instagram') ?>Seguidores no Instagram</span><b data-conta><?= isset($ig['seguidores']) ? $n($ig['seguidores']) : '–' ?></b><span class="delta">um perfil para os dois canais</span></div><?php endif; ?>
    <div class="num"><span class="r"><?= $ico('curtir') ?>Curtidas e comentários</span><b data-conta><?= $n($plat['Shorts']['eng'] + $plat['Longos 16:9']['eng'] + ($cn === 'juca' ? 0 : $plat['Instagram']['eng'])) ?></b><span class="delta"><?= $cn === 'juca' ? 'no YouTube' : 'YouTube e Instagram, desde novembro' ?></span></div>
  </div>

  <div class="cab"><h3 class="h22">Os vídeos do dia</h3><div class="seg" role="group" aria-label="Escolher o dia"><button type="button" data-mostra="dia-hoje" aria-pressed="true">Hoje</button><button type="button" data-mostra="dia-amanha" aria-pressed="false">Amanhã</button></div></div>
  <div id="dia-hoje"><?= $grade($hoje) ?></div><div id="dia-amanha" hidden><?= $grade($amanha) ?></div>

  <div class="duas">
    <?php $novelaViva = (bool)array_filter($dias, fn($d) => in_array($d['formato'] ?? '', ['Novela com votação', 'Terror A ou B']) && ($d['data'] ?? '') >= date('Y-m-d', strtotime('-1 day'))); ?>
    <?php if ($cn !== 'juca' && !$novelaViva): ?><div class="cartao"><h3>Votação</h3><div class="vazio">A novela com votação acabou no dia <?= $h(date('d/m', strtotime(max(array_map(fn($d) => ($d['formato'] ?? '') === 'Novela com votação' ? $d['data'] : '2000-01-01', $dias ?: [[]]))))) ?>. <?= $cn === 'lendas' ? 'Volta em 03/01, às 18h, com o terror A ou B. ' : '' ?>Os votos do Léo ficam na aba Votos.</div></div><?php endif; ?>
    <?php if ($cn !== 'juca' && $novelaViva): ?><div class="cartao"><div class="topo-c"><h3>Votação do episódio <?= (int)($V['episodio'] ?? 0) ?: '' ?></h3><a href="#publico">Ver todos os votos</a></div><?= isset($V['A']) ? $duelo($V) : '<div class="vazio">A votação aparece aqui depois do primeiro episódio.</div>' ?></div><?php endif; ?>
    <div class="cartao"><h3>Saldo de inscritos por dia</h3><div class="graf baixo" data-graf="saldo"></div></div>
  </div>
  <div class="cartao"><div class="topo-c"><h3>Views por dia no YouTube</h3><div class="seg" role="group" aria-label="Período do gráfico"><?php foreach ([7, 14, 30] as $q): ?><button type="button" data-periodo="<?= $q ?>" aria-pressed="<?= $q === 14 ? 'true' : 'false' ?>"><?= $q ?> dias</button><?php endforeach; ?></div></div>
    <div class="graf" data-graf="views"></div><p class="ap">O YouTube fecha esses números com 1 a 3 dias de atraso<?= $ultDia ? '. Último dia fechado: ' . $h(substr($br($ultDia), 0, 5)) : '' ?>.</p>
    <details class="tab"><summary>Ver em tabela</summary><div class="rolar"><table><thead><tr><th scope="col">Dia</th><th scope="col">Views</th><th scope="col">Saldo de inscritos</th></tr></thead><tbody><?php foreach (array_reverse(array_slice($DADOS['diario'], -30)) as $d): ?><tr><th scope="row"><?= $h($br($d['dia'])) ?></th><td><?= $n($d['views']) ?></td><td><?= $mais($d['saldo']) ?></td></tr><?php endforeach; ?></tbody></table></div></details></div>
  <div class="duas">
    <div class="cartao"><h3 class="com-ico"><span class="t-ok"><?= $ico('sobe') ?></span>Dando certo</h3><?= $veredito($bom) ?></div>
    <div class="cartao"><h3 class="com-ico"><span class="t-erro"><?= $ico('cai') ?></span>Não está dando certo</h3><?php foreach ($fraco as [$tp, $q, $v]): ?><p style="margin-top:0"><b><?= $tp === 'Deitado' ? 'Os vídeos deitados' : 'Os Shorts' ?> quase não são vistos:</b> <?= $q ?> vídeos somam <?= $n($v) ?> views.</p><?php endforeach; ?><?= $veredito($ruim) ?></div>
  </div>
  <p class="ap">O número grande compara com o vídeo do meio do mesmo tipo: 2× teve o dobro das views. Só entram vídeos com 2 a 21 dias no ar, por isso a série nova aparece aqui aos poucos.</p>
  <div class="cartao"><h3>Metas para ganhar dinheiro</h3><div class="metas">
    <?php foreach ($metas as [$rot, $a, $b]): if (str_starts_with($rot, 'TikTok') || ($cn === 'juca' && str_starts_with($rot, 'Instagram'))) continue; ?><div><div class="l"><span><?= $h($rot) ?></span><b><?= $pct(min($a, $b), $b) ?></b></div><?= $barra($a, $b) ?><small><?= $n($a) ?> de <?= $n($b) ?></small></div><?php endforeach; ?></div>
    <p class="ap" style="margin-bottom:0">Regras públicas das plataformas em novembro de 2026. Confira no app antes de contar com elas. O TikTok pede 10 mil seguidores, mas não libera esse número para o painel.</p></div>
  <div class="atalhos"><a href="#radar"><?= $ico('radar') ?>Possíveis virais de hoje</a><a href="#funil"><?= $ico('funil') ?>Testes e chance de estourar</a><a href="#publicados"><?= $ico('s-ok') ?>O que já saiu</a><a href="#viral"><?= $ico('ideia') ?>Mandar uma ideia</a></div>
</section>

<!-- VOTOS -->
<section class="aba" id="aba-publico" aria-labelledby="t-publico">
  <div class="cab"><div><h2 id="t-publico">O que o público decidiu</h2><p class="sub">Votos A ou B somados do YouTube e do Instagram, um por pessoa. O próximo episódio segue quem ganha.<?= !empty($V['quando']) ? ' Contado em ' . $h(date('d/m \à\s H:i', strtotime($V['quando']))) . '.' : '' ?></p></div></div>
  <?php $L = $V['leo'] ?? null; $K = $L['cofre'] ?? null; if ($K): $din = fn($x) => 'R$ ' . number_format((float)$x, fmod((float)$x, 1) ? 2 : 0, ',', '.'); ?>
  <div class="cartao"><h3>Cofre do Léo: <?= $h($din($K['total'] ?? 0)) ?></h3><p class="ap"><?= $n($soma($K['episodios'] ?? [], 'curtidas')) ?> curtidas (R$ 1 cada), <?= $n($soma($K['episodios'] ?? [], 'comentarios')) ?> comentários (R$ 0,50 cada) e <?= $n($K['seguidores_novos'] ?? 0) ?> seguidores novos (R$ 2 cada), no YouTube do Lendas e no Instagram. É dinheiro de desenho.</p><?= isset($L['A']) ? '<h3>Votação do episódio ' . (int)$L['episodio'] . ' do Léo</h3>' . $duelo($L) : '<div class="vazio">A estreia é em 17/12 às 20h. A contagem começa depois dela.</div>' ?></div>
  <?php endif; ?>
  <?php if (!isset($V['A'])): ?><div class="vazio">Os votos aparecem aqui depois da primeira contagem.</div><?php else: ?>
  <div class="cartao"><h3>Episódio <?= (int)$V['episodio'] ?> · votação mais recente</h3><?= $duelo($V, true) ?>
    <p class="ap" style="margin-bottom:0"><?php $p = []; foreach (['youtube' => 'YouTube', 'instagram' => 'Instagram'] as $r => $rn) if (isset($V[$r])) $p[] = $rn . ': ' . (int)($V[$r]['A'] ?? 0) . ' na A, ' . (int)($V[$r]['B'] ?? 0) . ' na B (' . $n($V[$r]['comentarios'] ?? 0) . ' comentários)'; echo $h(implode(' · ', $p)); ?><?= $p ? '. ' : '' ?>O TikTok não deixa ler os comentários.</p></div>
  <div class="duas">
    <div class="cartao"><h3>Placar dos episódios</h3><?php if (!$hist): ?><div class="vazio">O placar começa no próximo episódio.</div><?php endif; foreach (array_reverse($hist) as $e): ?><div class="placar"><p><b>Episódio <?= (int)$e['episodio'] ?></b> <small><?= $h($e['titulo'] ?? '') ?></small></p><?= $duelo($e) ?></div><?php endforeach; ?></div>
    <div class="cartao"><h3>Comentários que podem virar ideia</h3><?php if (empty($V['comentarios_destaque'])): ?><div class="vazio">Nenhum comentário fora dos votos ainda.</div><?php else: ?><ul class="coment"><?php foreach ($V['comentarios_destaque'] as $c): ?><li><span><?= $h($c['texto'] ?? '') ?></span><small><?= $ico(($c['rede'] ?? '') === 'instagram' ? 'instagram' : 'youtube') ?><span class="so-leitor"><?= $h($c['rede'] ?? '') ?></span><?= $ico('curtir') ?><span class="so-leitor">curtidas:</span> <?= (int)($c['curtidas'] ?? 0) ?></small></li><?php endforeach; ?></ul><?php endif; ?></div>
  </div>
  <div class="cartao"><h3>Qual abertura segura mais gente</h3><?php if (empty($V['ganchos'])): ?><div class="vazio">O teste começou em 15/12. O YouTube leva de 1 a 3 dias para dizer quanto cada vídeo foi assistido, e o ranking aparece aqui sozinho.</div><?php else: echo $barras(array_map(fn($g) => [$abertura($g['gancho']), $g['media_assistiu_pct'], $g['videos'] . ($g['videos'] === 1 ? ' vídeo' : ' vídeos') . ' · média de ' . $n($g['media_views']) . ' views'], $V['ganchos']), '%'); endif; ?></div>
  <div class="cartao"><h3>Vídeos da série, do melhor para o pior</h3><div class="rolar" tabindex="0" role="region" aria-label="Tabela dos vídeos da série"><table class="ord"><thead><tr><th scope="col">Vídeo</th><th scope="col">Dia</th><th scope="col">Views YouTube</th><th scope="col">Assistem</th><th scope="col">Curtidas YouTube</th><th scope="col">Curtidas Instagram</th><th scope="col">Coment. Instagram</th></tr></thead><tbody>
    <?php foreach ($V['ultimos_videos'] ?? [] as $v): ?><tr><th scope="row"><b><?= $h($v['titulo'] ?? '') ?></b><br><small><?= ($v['tipo'] ?? '') === 'novela' ? 'Novela' : 'História solta' ?><?= !empty($v['gancho']) ? ' · ' . $h($abertura($v['gancho'])) : '' ?> · “<?= $h($v['primeira_fala'] ?? '') ?>”</small></th><td data-v="<?= (int)strtotime($v['quando'] ?? '') ?>"><?= $h(substr($br($v['quando'] ?? ''), 0, 5)) ?></td><?php foreach (['views_youtube', 'assistiu_pct', 'curtidas_youtube', 'curtidas_instagram', 'comentarios_instagram'] as $k): $x = $v[$k] ?? null; ?><td data-v="<?= $h($x ?? -1) ?>"><?= $x === null ? '–' : $n($x) . ($k === 'assistiu_pct' ? '%' : '') ?></td><?php endforeach; ?></tr><?php endforeach; ?></tbody></table></div></div>
  <?php endif; ?>
</section>

<!-- AGENDA -->
<?php $fut = []; foreach ($dias as $d) if (($d['data'] ?? '') >= $hoje && !in_array($d['situacao'] ?? '', ['publicado'], true)) $fut[$d['data']][] = $d;
  $pub = array_values(array_filter(array_reverse($dias), fn($d) => ($d['situacao'] ?? '') === 'publicado')); $falhou = array_values(array_filter(array_reverse($dias), fn($d) => ($d['data'] ?? '') < $hoje && ($d['situacao'] ?? '') !== 'publicado'));
  $saiuHoje = count(array_filter($pub, fn($d) => $d['data'] === $hoje)); ?>
<section class="aba" id="aba-calendario" aria-labelledby="t-cal">
  <div class="cab"><div><h2 id="t-cal">Agenda</h2><p class="sub"><?= $h($C['horario']) ?>.</p></div><?php if ($saiuHoje): ?><a class="bt-l" href="#publicados"><?= $ico('s-ok') . $saiuHoje . ($saiuHoje === 1 ? ' já saiu hoje' : ' já saíram hoje') ?></a><?php endif; ?></div>
  <nav class="faixa" aria-label="Próximos 7 dias"><?php for ($i = 0; $i < 7; $i++): $dt = date('Y-m-d', strtotime("+$i day")); $q = count($fut[$dt] ?? []); ?><button type="button" data-pula="ag-<?= $dt ?>" <?= $q ? '' : 'disabled' ?>><small><?= $i === 0 ? 'Hoje' : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][(int)date('w', strtotime($dt))] ?></small><b><?= (int)substr($dt, 8) ?></b><span><?= $q ? $q . ($q === 1 ? ' vídeo' : ' vídeos') : 'a criar' ?></span></button><?php endfor; ?></nav>
  <?php if (!$fut): ?><div class="vazio" style="margin-top:16px">Nada criado de hoje em diante.</div><?php endif; ?>
  <?php foreach ($fut as $dt => $l): ?>
  <section class="ag-dia" id="ag-<?= $h($dt) ?>" tabindex="-1" aria-label="<?= $h($semana($dt) . ', ' . substr($br($dt), 0, 5)) ?>">
    <div class="ag-data"><b><?= (int)substr($dt, 8) ?></b><span><?= $dt === $hoje ? 'Hoje' : ($dt === $amanha ? 'Amanhã' : $semana($dt)) ?></span><small><?= $h(substr($br($dt), 0, 5)) ?></small></div>
    <div class="ag-lista"><?php foreach ($l as $d): ?><article class="ev"><?= $capa($d, '<b class="hora">' . $h(str_replace(':00', 'h', $d['hora'] ?? '')) . '</b>') ?><div class="txt"><small><?= $h($d['formato'] ?? '') ?><?= ($d['tipo'] ?? '') === 'longo' ? ' · deitado' : '' ?></small><h4><?= $h($d['lenda'] ?? '') ?></h4><?= $chance($d) ?><div class="redinhas"><?php foreach (['youtube' => 'YouTube', 'tiktok' => 'TikTok', 'instagram' => 'Instagram'] as $r => $rn): $st = $r === 'youtube' ? ($d['situacao'] ?? '') : ($d['redes'][$r]['status'] ?? ''); if ($st === 'NAO_VAI' || (!$st && ($cn === 'juca' || ($d['tipo'] ?? '') === 'longo'))) continue; $bom2 = in_array($st, ['agendado', 'AGENDADO', 'PUBLICADO'], true); $ruim2 = str_contains(strtolower($st), 'erro'); ?><span class="<?= $ruim2 ? 't-erro' : ($bom2 ? 't-ok' : 't-atencao') ?>" title="<?= $rn . ': ' . ($ruim2 ? 'erro' : ($bom2 ? 'agendado' : 'ainda não enviado')) ?>"><?= $ico($r) . $ico($ruim2 ? 's-erro' : ($bom2 ? 's-ok' : 's-hora'), 'p') ?><span class="so-leitor"><?= $rn . ': ' . ($ruim2 ? 'erro' : ($bom2 ? 'agendado' : 'ainda não enviado')) ?></span></span><?php endforeach; ?></div></div></article><?php endforeach; ?></div>
  </section><?php endforeach; ?>
  <p class="ap">Os roteiros são escritos às <?= $cn === 'juca' ? '6h30 de segunda, terça, quinta e sexta' : '4h30 da manhã. A novela das 18h é escrita no próprio dia, depois de contar os votos' ?>. Visto verde: já está programado naquela rede.</p>
</section>

<!-- PUBLICADOS -->
<section class="aba" id="aba-publicados" aria-labelledby="t-pub">
  <div class="cab"><div><h2 id="t-pub">Publicados</h2><p class="sub"><?= count($pub) ?> vídeos no ar neste canal. Toque no número de cada rede para abrir o post.</p></div></div>
  <div class="filtros"><div class="seg" role="group" aria-label="Tipo de vídeo"><?php foreach (['' => 'Todos', 'serie' => 'Série nova', 'longo' => 'Deitados', 'antigo' => 'Antigos'] as $k => $r): if ($cn === 'juca' && in_array($k, ['serie', 'antigo'])) continue; ?><button type="button" data-pub="<?= $k ?>" aria-pressed="<?= $k === '' ? 'true' : 'false' ?>"><?= $r ?></button><?php endforeach; ?></div>
    <select id="ordem" aria-label="Ordem"><option value="quando">Mais novos primeiro</option><option value="views">Mais vistos primeiro</option></select><input type="search" id="busca" aria-label="Buscar vídeo pelo nome" placeholder="Buscar vídeo…"></div>
  <div class="vids" id="pub"><?php foreach ($pub as $d): $vy = (int)($d['numeros']['views'] ?? 0); $tot = $vy + (int)($d['redes']['tiktok']['views'] ?? 0) + (int)($d['redes']['instagram']['views'] ?? 0); $lg = ($d['tipo'] ?? '') === 'longo'; $x = !$lg && $normal >= 50 ? $vy / $normal : 0; ?><article class="vid" data-tipo="<?= $lg ? 'longo' : (($d['formato'] ?? '') === 'Formato antigo' ? 'antigo' : 'serie') ?>" data-views="<?= $tot ?>" data-quando="<?= $h($d['data'] . $d['hora']) ?>"><?= $capa($d, ($x >= 2 ? '<b class="pos">' . $dec($x) . '× o normal</b>' : '') . ($tot ? '<b class="tot">' . $ico('olho') . $kilo($tot) . '</b>' : '')) ?><div class="txt"><small><?= $h(substr($br($d['data']), 0, 5)) ?> às <?= $h(str_replace(':00', 'h', $d['hora'])) ?> · <?= $h($d['formato'] ?? '') ?></small><h4><?= $h($d['lenda'] ?? '') ?></h4><div class="minis"><?= $porRede($d) ?></div></div></article><?php endforeach; ?></div>
  <p class="ap" id="nada" role="status"><?= $pub ? '' : 'O primeiro vídeo aparece aqui assim que sair.' ?></p><button type="button" class="bt mais" id="mais-pub" hidden>Mostrar mais</button>
  <?php if ($falhou): ?><details class="alerta"><summary><?= $ico('s-pausa') ?><span><?= count($falhou) ?> que não estão no ar</span><small>ver quais</small></summary><ul><?php foreach (array_slice($falhou, 0, 60) as $d): ?><li><span><b><?= $h($d['lenda'] ?? '') ?></b><br><small><?= $h(substr($br($d['data']), 0, 5)) ?> · <?= $h($d['situacao'] ?? '') ?></small></span></li><?php endforeach; ?></ul></details><?php endif; ?>
</section>

<!-- YOUTUBE -->
<section class="aba" id="aba-shorts" aria-labelledby="t-yt">
  <div class="cab"><div><h2 id="t-yt">YouTube</h2><p class="sub">Todos os vídeos no ar desde novembro. Toque no título de uma coluna para ordenar.</p></div><div class="seg" role="group" aria-label="Tipo de vídeo"><button type="button" data-mostra="tipo-curto" aria-pressed="true">Shorts</button><button type="button" data-mostra="tipo-longo" aria-pressed="false">Deitados</button></div></div>
  <?php $quatro = function ($k, $rot, $r3, $v3) use ($plat, $n, $pct) { foreach ([[$rot, $n($plat[$k]['videos'])], ['Views', $n($plat[$k]['views'])], [$r3, $v3], ['Curtem ou comentam', $pct($plat[$k]['eng'], $plat[$k]['views'])]] as [$r, $v]) echo '<div class="num"><span class="r">' . $r . '</span><b>' . $v . '</b></div>'; }; ?>
  <div id="tipo-curto">
    <div class="numeros"><?php $quatro('Shorts', 'Shorts no ar', 'Média por Short', $n($plat['Shorts']['views'] / max(1, $plat['Shorts']['videos']))); ?></div>
    <?php $leg = '<div class="leg"><span><i style="background:var(--a)"></i>Formato antigo</span><span><i style="background:var(--b)"></i>Série nova</span></div>';
      $faixa = []; foreach ([[0, 40, 'Menos de 40%'], [40, 60, 'De 40% a 60%'], [60, 80, 'De 60% a 80%'], [80, 1e9, '80% ou mais']] as [$a, $b, $rot]) { $l = array_filter($shorts, fn($v) => isset($v['retencao_pct']) && $v['retencao_pct'] >= $a && $v['retencao_pct'] < $b); if ($l) $faixa[] = [$rot, round($soma($l, 'views') / count($l)), count($l) . (count($l) === 1 ? ' vídeo' : ' vídeos')]; } ?>
    <div class="cartao"><div class="topo-c"><h3>Views de cada Short, do mais antigo ao mais novo</h3><?= $leg ?></div><div class="graf" data-graf="rede" data-rede="curtos"></div></div>
    <div class="cartao"><h3>Quem segura o público ganha mais views?</h3><p class="sub" style="margin:0 0 14px">Média de views dos Shorts, separados por quanto do vídeo as pessoas assistem.</p><?= $barras($faixa, ' views') ?></div>
    <div class="duas"><div class="cartao"><h3>Média de views por formato</h3><?= $barras(array_map(fn($k, $v) => [$k, round($v['views'] / max(1, $v['videos'])), $v['videos'] . ' vídeos'], array_keys($porLenda), $porLenda)) ?></div>
    <div class="cartao"><h3>Como ler</h3><ul class="dicas"><li>No Short, o que manda é <b>quanto do vídeo as pessoas assistem</b>. Acima de 80%, a abertura está boa.</li><li>Curtidas e comentários acima de 3% das views é bom para canal novo.</li></ul></div></div>
    <div class="cartao"><h3>Cada Short</h3><?= tabela($shorts, $h, $n) ?></div>
  </div>
  <div id="tipo-longo" hidden>
    <div class="numeros"><?php $quatro('Longos 16:9', 'Vídeos deitados', 'Horas assistidas', $n($horasLongo)); ?></div>
    <div class="cartao"><p style="margin:0">Agora toda história principal sai em pé e também deitada, desenhada em tela cheia. No fim de cada história votada do Lendas sai ela inteira num vídeo só.</p></div>
    <div class="cartao"><div class="topo-c"><h3>Views de cada deitado, do mais antigo ao mais novo</h3><?= $leg ?></div><div class="graf" data-graf="rede" data-rede="longos"></div></div>
    <div class="cartao"><h3>Cada vídeo deitado</h3><?= tabela($longos, $h, $n) ?></div>
  </div>
</section>

<!-- INSTAGRAM -->
<section class="aba" id="aba-instagram" aria-labelledby="t-ig">
  <div class="cab"><div><h2 id="t-ig">Instagram</h2><p class="sub">Um perfil só, @grana.com.nico, recebe os vídeos das Lendas e do Nico. Aqui eles aparecem juntos, separados por canal.</p></div></div>
  <?php if (!empty($ig['erro'])): ?><div class="cartao t-erro">A última coleta falhou: <?= $h($ig['erro']) ?></div><?php endif; ?>
  <?php $igl = 'https://www.instagram.com/grana.com.nico/'; $mostraRede('instagram', $IG, ['lendas' => $igl, 'nico' => $igl]); ?>
</section>

<!-- TIKTOK -->
<section class="aba" id="aba-tiktok" aria-labelledby="t-tt">
  <div class="cab"><div><h2 id="t-tt">TikTok</h2><p class="sub">As duas contas juntas: @lendas.do.brasill e @grana.com.nico.</p></div></div>
  <?php $mostraRede('tiktok', $TT, ['lendas' => $CANAIS['lendas']['tt'], 'nico' => $CANAIS['nico']['tt']]); ?>
</section>

<!-- TIKTOK SHOP: vídeos da @vaiquejuca, produtos, vendas anotadas pelo dono e o que está em alta -->
<?php $sv = $SHOP['videos'] ?? []; $vit = $SHOP['vitrine'] ?? []; $ALTA = $estado['produtosAlta'] ?? []; $noAr = array_filter($sv, fn($v) => ($v['status'] ?? '') === 'publicado'); $real = fn($x) => 'R$ ' . number_format((float)$x, 2, ',', '.');
  $vMes = array_filter($VENDAS, fn($v) => str_starts_with($v['data'], date('Y-m'))); $com = $soma($VENDAS, 'comissao'); $vShop = $soma($noAr, 'views');
  // um resumo por produto da vitrine: vídeos, views, vendas e comissão
  $prod = []; foreach ($vit as $p) $prod[$p['nome']] = $p + ['nv' => 0, 'views' => 0, 'ag' => 0, 'qtd' => 0, 'com' => 0.0];
  foreach ($sv as $v) { $k = $v['produto'] ?? ''; if (!isset($prod[$k])) foreach ($vit as $p) if (!empty($v['link_produto']) && ($p['link'] ?? '') === $v['link_produto']) $k = $p['nome']; $prod[$k] ??= ['nome' => $k, 'preco' => $v['preco'] ?? '', 'link' => $v['link_produto'] ?? '', 'uso' => '', 'nv' => 0, 'views' => 0, 'ag' => 0, 'qtd' => 0, 'com' => 0.0]; if (($v['status'] ?? '') === 'publicado') { $prod[$k]['nv']++; $prod[$k]['views'] += (int)($v['views'] ?? 0); } elseif (($v['status'] ?? '') === 'agendado') $prod[$k]['ag']++; }
  foreach ($VENDAS as $v) if (isset($prod[$v['produto']])) { $prod[$v['produto']]['qtd'] += $v['qtd']; $prod[$v['produto']]['com'] += $v['comissao']; }
  $serve = array_filter($prod, fn($p) => !preg_match('/caro|suplemento|não usar|não combina/u', $p['uso'] ?? '')); uasort($serve, fn($a, $b) => [$b['com'], $b['views'], $b['ag']] <=> [$a['com'], $a['views'], $a['ag']]);
  $fila = array_filter($serve, fn($p) => in_array($p['uso'] ?? '', ['na fila', 'próximo'], true)); $agenda = array_values(array_filter($sv, fn($v) => ($v['status'] ?? '') === 'agendado' && ($v['quando'] ?? '') >= date('Y-m-d H:i'))); usort($agenda, fn($a, $b) => $a['quando'] <=> $b['quando']); $top = $noAr; usort($top, fn($a, $b) => ($b['views'] ?? 0) <=> ($a['views'] ?? 0)); ?>
<section class="aba" id="aba-shop" aria-labelledby="t-shop">
  <div class="cab"><div><h2 id="t-shop">TikTok Shop</h2><p class="sub">Tudo o que vende pela <a href="https://www.tiktok.com/@vaiquejuca" target="_blank" rel="noopener">@vaiquejuca</a>: vídeos, produtos de afiliado, vendas, comissão e o que está em alta.</p></div></div>
  <nav class="pulos" aria-label="Partes desta tela"><?php foreach (['sh-vendas' => 'Vendas', 'sh-alta' => 'Produtos em alta', 'sh-prod' => 'Meus produtos', 'sh-videos' => 'Vídeos', 'sh-prox' => 'Próximos'] as $k => $r): ?><button type="button" data-pula="<?= $k ?>"><?= $r ?></button><?php endforeach; ?></nav>
  <div class="numeros">
    <div class="num"><span class="r"><?= $ico('saco') ?>Comissão anotada</span><b><?= $VENDAS ? $real($com) : 'sem dado' ?></b><span class="delta"><?= $VENDAS ? $real($soma($vMes, 'comissao')) . ' neste mês' : 'anote a primeira venda aqui embaixo' ?></span></div>
    <div class="num"><span class="r"><?= $ico('s-ok') ?>Itens vendidos</span><b><?= $VENDAS ? $n($soma($VENDAS, 'qtd')) : 'sem dado' ?></b><span class="delta"><?= $VENDAS ? $real($soma($VENDAS, 'valor')) . ' em vendas' : 'o TikTok só mostra no app' ?></span></div>
    <div class="num"><span class="r"><?= $ico('olho') ?>Views com produto</span><b data-conta><?= $n($vShop) ?></b><span class="delta"><?= count($noAr) ?> vídeos no ar</span></div>
    <div class="num"><span class="r"><?= $ico('grafico') ?>Ganho por mil views</span><b><?= $VENDAS && $vShop ? $real(1000 * $com / $vShop) : 'sem dado' ?></b><span class="delta">comissão dividida pelas views</span></div>
  </div>

  <div class="grade" id="sh-vendas" tabindex="-1" style="margin-top:16px">
    <div class="cartao" style="margin-top:0"><h3>Vendas</h3><?php if (!$VENDAS): ?><div class="vazio">Nenhuma venda anotada. No app do TikTok, abra TikTok Shop, Ganhos. Se tiver venda lá, copie os números para o formulário e eles entram nas contas desta tela.</div><?php else: ?>
      <div class="rolar" tabindex="0" role="region" aria-label="Vendas anotadas"><table><thead><tr><th scope="col">Produto</th><th scope="col">Dia</th><th scope="col">Itens</th><th scope="col">Venda</th><th scope="col">Comissão</th><th scope="col"><span class="so-leitor">Apagar</span></th></tr></thead><tbody><?php foreach (array_slice(array_reverse($VENDAS), 0, 60) as $v): ?><tr><th scope="row"><?= $h($v['produto']) ?></th><td><?= $h(substr($br($v['data']), 0, 5)) ?></td><td><?= $n($v['qtd']) ?></td><td><?= $real($v['valor']) ?></td><td><b><?= $real($v['comissao']) ?></b></td><td><form method="post" action="?canal=<?= $cn ?>" onsubmit="return confirm('Apagar esta venda?')"><input type="hidden" name="ficha" value="<?= $h($FICHA) ?>"><input type="hidden" name="apaga_venda" value="<?= $h($v['id']) ?>"><button class="mini">Apagar</button></form></td></tr><?php endforeach; ?></tbody></table></div><?php endif; ?></div>
    <aside class="cartao" style="margin-top:0"><h3>Anotar venda</h3><p class="sub" style="margin:0">Fica guardado só neste painel, com a sua senha. Não vai para o arquivo público do projeto.</p>
      <form method="post" action="?canal=<?= $cn ?>"><input type="hidden" name="ficha" value="<?= $h($FICHA) ?>">
        <label for="vd-p">Produto</label><select id="vd-p" name="venda_produto" required><?php foreach ($prod as $p): if ($p['nome'] !== ''): ?><option><?= $h($p['nome']) ?></option><?php endif; endforeach; ?></select>
        <div class="par"><div><label for="vd-d">Dia</label><input id="vd-d" type="date" name="venda_data" value="<?= date('Y-m-d') ?>" max="<?= date('Y-m-d') ?>" required></div><div><label for="vd-q">Itens</label><input id="vd-q" type="number" name="venda_qtd" min="1" max="9999" value="1" required></div></div>
        <div class="par"><div><label for="vd-v">Total da venda (R$)</label><input id="vd-v" name="venda_valor" inputmode="decimal" placeholder="29,90" required></div><div><label for="vd-c">Sua comissão (R$)</label><input id="vd-c" name="venda_comissao" inputmode="decimal" placeholder="3,50" required></div></div>
        <?php if ($erroVenda): ?><p class="t-erro" role="alert"><?= $h($erroVenda) ?></p><?php endif; ?><button class="bt">Anotar venda</button></form></aside>
  </div>

  <div class="cab" id="sh-alta" tabindex="-1"><div><h3 class="h22">Produtos em alta</h3><p class="sub"><?= $h($ALTA['resumo'] ?? 'O radar de produtos ainda não rodou.') ?></p></div><?php if (!empty($ALTA['quando'])): ?><small>Atualizado em <?= $h(date('d/m \à\s H:i', strtotime($ALTA['quando']))) ?></small><?php endif; ?></div>
  <div class="ideias"><?php foreach ($ALTA['produtos'] ?? [] as $p): [$rt, $cl, $ic] = ['na vitrine' => ['Já está na vitrine', 't-ok', 's-ok'], 'não combina' => ['Não vale a pena', 't-nada', 's-nada']][$p['situacao'] ?? ''] ?? ['Falta adicionar na vitrine', 't-atencao', 's-hora']; ?><article class="cartao"><span class="estado <?= $cl ?>"><?= $ico($ic) ?><span><?= $rt ?></span></span><h4><?= $h($p['nome'] ?? '') ?></h4><p><?= $h($p['por_que'] ?? '') ?></p><small>Preço: <?= $h($p['faixa_preco'] ?? '–') ?></small>
    <div class="minis"><?php foreach ($p['sinais'] ?? [] as $s): if (!str_starts_with($s['link'] ?? '', 'https://')) continue; ?><a class="mini" href="<?= $h($s['link']) ?>" target="_blank" rel="noopener"><?= $ico('play') ?><span><?= $h($s['texto'] ?? '') ?>: <?= $kilo((float)($s['views'] ?? 0)) ?> views<?= !empty($s['vezes']) ? ', ' . $dec($s['vezes'], 0) . '× o normal' : '' ?></span></a><?php endforeach; ?></div></article><?php endforeach; ?></div>

  <div class="cab" id="sh-prod" tabindex="-1"><div><h3 class="h22">Meus produtos de afiliado</h3><p class="sub"><?= count($serve) ?> servem para vídeo e <?= count($fila) ?> ainda não têm vídeo. Os caros demais, suplementos e produtos com promessa no corpo ficam fora.</p></div></div>
  <div class="cartao" style="margin-top:0"><div class="rolar" tabindex="0" role="region" aria-label="Produtos de afiliado"><table class="ord"><thead><tr><th scope="col">Produto</th><th scope="col">Preço</th><th scope="col">Vídeos</th><th scope="col">Views</th><th scope="col">Vendidos</th><th scope="col">Comissão</th></tr></thead><tbody><?php foreach ($serve as $p): ?><tr><th scope="row"><?php if (str_starts_with($p['link'] ?? '', 'https://')): ?><a href="<?= $h($p['link']) ?>" target="_blank" rel="noopener"><?= $h($p['nome']) ?></a><?php else: ?><?= $h($p['nome']) ?><?php endif; ?></th><td data-v="<?= (float)str_replace(['R$ ', '.', ','], ['', '', '.'], $p['preco'] ?? '') ?>"><?= $h($p['preco'] ?? '–') ?></td><td data-v="<?= $p['nv'] + $p['ag'] / 10 ?>"><?= $p['nv'] ?: ($p['ag'] ? 'agendado' : 'na fila') ?></td><td data-v="<?= $p['views'] ?>"><?= $p['nv'] ? $n($p['views']) : '–' ?></td><td data-v="<?= $p['qtd'] ?>"><?= $p['qtd'] ? $n($p['qtd']) : '–' ?></td><td data-v="<?= $p['com'] ?>"><?= $p['com'] ? $real($p['com']) : '–' ?></td></tr><?php endforeach; ?></tbody></table></div></div>

  <div class="cab" id="sh-videos" tabindex="-1"><h3 class="h22">Vídeos com produto</h3></div>
  <div class="cartao" style="margin-top:0"><?= $barras(array_map(fn($v) => [$v['titulo'] ?? '', (int)($v['views'] ?? 0), ($v['produto'] ?? '') . ', ' . $n($v['likes'] ?? 0) . ' curtidas, ' . $n($v['comentarios'] ?? 0) . ' comentários'], array_slice($top, 0, 12)), ' views') ?><?php foreach ($sv as $v) if (($v['status'] ?? '') === 'segurado') echo '<p class="t-erro">Segurado: ' . $h($v['titulo'] ?? '') . '. ' . $h($v['motivo'] ?? 'Aviso do TikTok.') . '</p>'; ?>
    <p class="ap" style="margin-bottom:0"><?= !empty($SHOP['medido']) ? 'Contado em ' . $h(date('d/m \à\s H:i', strtotime($SHOP['medido']))) . '.' : '' ?></p></div>
  <div class="cartao" id="sh-prox" tabindex="-1"><h3>Próximos vídeos com produto</h3><?php if (!$agenda): ?><div class="vazio">Nenhum vídeo com produto agendado.</div><?php else: ?><ul class="lista"><?php foreach ($agenda as $v): ?><li><b class="vezes"><?= $h(substr($br(substr($v['quando'], 0, 10)), 0, 5)) ?></b><span class="cresce"><?= $h($v['titulo'] ?? '') ?><small><?= $h($v['produto'] ?? '') ?>, <?= $h($v['preco'] ?? '') ?>, às <?= $h(str_replace(':00', 'h', substr($v['quando'], 11, 5))) ?></small></span></li><?php endforeach; ?></ul><?php endif; ?></div>
</section>

<!-- FUNIL E TESTES -->
<section class="aba" id="aba-funil" aria-labelledby="t-fu">
  <div class="cab"><div><h2 id="t-fu">Funil e testes</h2><p class="sub">O que mudamos, o que estamos testando agora e a chance de cada próximo vídeo. Recalculado sozinho todos os dias.</p></div></div>
  <nav class="pulos" aria-label="Partes desta tela"><?php foreach (['fu-funil' => 'Funil', 'fu-chance' => 'Chance de estourar', 'fu-testes' => 'Testes', 'fu-sabemos' => 'Conclusões', 'fu-mudou' => 'O que mudou', 'fu-diario' => 'Dia a dia'] as $k => $r): ?><button type="button" data-pula="<?= $k ?>"><?= $r ?></button><?php endforeach; ?></nav>

  <?php $todosYt = array_merge($shorts, $longos); $mil = function ($l) use ($soma) { $v = $soma($l, 'views'); $rt = array_filter($l, fn($x) => isset($x['retencao_pct'])); $vr = $soma($rt, 'views'); return $v ? ['n' => count($l), 'views' => $v, 'fica' => $vr ? array_sum(array_map(fn($x) => min(100, $x['retencao_pct']) * $x['views'], $rt)) / $vr : null, 'likes' => 1000 * $soma($l, 'likes') / $v, 'comentarios' => 1000 * $soma($l, 'comentarios') / $v, 'insc' => 1000 * $soma($l, 'inscritos_ganhos') / $v] : null; };
    $Z = $mil($todosYt); $num1 = fn($x) => $x === null ? '–' : $dec($x, $x < 10 ? 1 : 0); ?>
  <div class="cartao" id="fu-funil" tabindex="-1"><h3>De cada 1.000 views no YouTube</h3>
    <?php if (!$Z): ?><div class="vazio">O funil aparece quando o primeiro vídeo tiver views.</div><?php else: ?>
    <ol class="passos"><li><?= $ico('olho') ?><b>1.000</b><span>views</span></li><li><?= $ico('play') ?><b><?= $Z['fica'] === null ? '–' : $num1($Z['fica']) . '%' ?></b><span>do vídeo é assistido, em média</span></li><li><?= $ico('curtir') ?><b><?= $num1($Z['likes']) ?></b><span>curtem</span></li><li><?= $ico('voto') ?><b><?= $num1($Z['comentarios']) ?></b><span>comentam</span></li><li><?= $ico('gente') ?><b><?= $num1($Z['insc']) ?></b><span>viram inscritos</span></li></ol>
    <?php $lin = array_filter(['Série nova' => $mil(array_filter($shorts, fn($v) => isset($novela[$v['id']]))), 'Formato antigo' => $mil(array_filter($shorts, fn($v) => !isset($novela[$v['id']]))), 'Deitados' => $mil($longos)]); if (count($lin) > 1): ?>
    <div class="rolar"><table><thead><tr><th scope="col">A cada 1.000 views</th><th scope="col">Assistem</th><th scope="col">Curtem</th><th scope="col">Comentam</th><th scope="col">Seguem</th><th scope="col">Vídeos</th></tr></thead><tbody><?php foreach ($lin as $k => $x): ?><tr><th scope="row"><?= $k ?></th><td><?= $x['fica'] === null ? '–' : $num1($x['fica']) . '%' ?></td><?php foreach (['likes', 'comentarios', 'insc'] as $c): ?><td><?= $num1($x[$c]) ?></td><?php endforeach; ?><td><?= $x['n'] ?></td></tr><?php endforeach; ?></tbody></table></div><?php endif; endif; ?></div>

  <?php $prox = array_values(array_filter($dias, fn($d) => !empty($d['chance']) && ($d['situacao'] ?? '') !== 'publicado' && $d['data'] >= $hoje)); usort($prox, fn($a, $b) => $b['chance']['pct'] <=> $a['chance']['pct']); ?>
  <div class="cartao" id="fu-chance" tabindex="-1"><h3>Chance de cada próximo vídeo estourar</h3>
    <?php if ($normal): ?><p class="sub" style="margin:0 0 14px">Um Short deste canal faz normalmente <b class="claro"><?= $n($normal) ?> views</b>. Estourar é passar de <b class="claro"><?= $n($normal * 2) ?></b>: aconteceu em <?= (int)$FU['bateram'] ?> de <?= (int)$FU['maduros'] ?> vídeos. Isso ainda não é um viral de milhão, é o primeiro degrau: o vídeo que o YouTube decide mostrar mais.<?php if (!empty($FU['recorde'])): ?> Recorde: <a href="https://youtu.be/<?= rawurlencode($FU['recorde']['id']) ?>" target="_blank" rel="noopener"><?= $h($FU['recorde']['titulo']) ?></a>, com <?= $n($FU['recorde']['views']) ?>.<?php endif; ?></p><?php endif; ?>
    <?php if (!$prox): ?><div class="vazio">A conta precisa de 10 Shorts com 2 dias no ar e de vídeos programados.</div><?php else: ?><ol class="chances"><?php foreach ($prox as $d): $c = $d['chance']; [$t, $cl, $i] = $nivel($c); ?><li><div class="pc"><b><?= (int)$c['pct'] ?>%</b><span class="t-<?= $cl ?>"><?= $ico($i) ?></span></div><div class="cresce"><h4><?= $h($d['lenda']) ?></h4><small><?= $d['data'] === $hoje ? 'Hoje' : ($d['data'] === $amanha ? 'Amanhã' : substr($br($d['data']), 0, 5)) ?> às <?= $h(str_replace(':00', 'h', $d['hora'])) ?> · <?= $t ?></small><div class="regua" aria-hidden="true"><i style="width:<?= min(100, (int)$c['pct'] * 2) ?>%"></i><u style="left:<?= min(100, (int)$c['base'] * 2) ?>%"></u></div><small><?php $p = []; foreach ($c['motivos'] as $m) if ($m['videos']) $p[] = ['abertura' => 'abertura “' . $abertura($m['nome']) . '”', 'formato' => 'formato ' . $m['nome'], 'hora' => 'às ' . str_replace(':00', 'h', $m['nome'])][$m['k']] . ': ' . $m['bateram'] . ' de ' . $m['videos'] . ' estouraram'; echo $h(implode(' · ', $p) ?: 'Primeira vez que testamos esta combinação: vale a média do canal.'); ?></small></div></li><?php endforeach; ?></ol>
    <p class="ap" style="margin-bottom:0">A régua vai até 50%; o risco branco é a média do canal (<?= (int)$prox[0]['chance']['base'] ?>%). É uma estimativa feita com os nossos vídeos parecidos, não uma garantia. Quanto mais vídeos saem, mais ela acerta.</p><?php endif; ?></div>

  <div class="cab" id="fu-testes" tabindex="-1"><div><h3 class="h22">Testes rodando agora</h3><p class="sub">Um vídeo entra na conta depois de 2 dias no ar. Cada opção precisa de 5 vídeos para valer.</p></div></div>
  <?php if (empty($FU['testes'])): ?><div class="vazio">Os testes deste canal começam quando ele tiver vídeos suficientes.</div><?php endif; ?>
  <div class="duas"><?php foreach ($FU['testes'] ?? [] as $t): $un = ['views' => ' views', 'retencao' => '% assistido', 'comentarios' => ' coment. por mil'][$t['medida']]; $nomeG = fn($g) => $t['id'] === 'aberturas' ? $abertura($g) : ($t['id'] === 'horario' ? 'Às ' . str_replace(':00', 'h', $g) : $g); $mx = max(1, ...array_map(fn($g) => (float)$g['valor'], $t['grupos'] ?: [['valor' => 0]])); ?>
    <div class="cartao teste"><div class="topo-c"><h3><?= $h($t['nome']) ?></h3><?php [$sc, $si, $sn] = ['coletando' => ['t-atencao', 's-hora', 'medindo'], 'tem vencedor' => ['t-ok', 's-ok', 'tem vencedor'], 'empate' => ['', 's-nada', 'empatado']][$t['situacao']]; ?><span class="estado <?= $sc ?>"><?= $ico($si) ?><span><?= $sn ?></span></span></div>
      <p class="sub" style="margin:0 0 12px"><?= $h($t['pergunta']) ?> <small>Desde <?= $h(substr($br($t['inicio']), 0, 5)) ?>.</small></p>
      <ul class="barras"><?php foreach (array_slice($t['grupos'], 0, 7) as $g): ?><li><div class="l"><span><?= $h($nomeG($g['nome'])) ?></span><b><?= $g['valor'] === null ? 'sem número ainda' : $dec($g['valor'], $t['medida'] === 'comentarios' ? 1 : 0) . $un ?></b></div><?php if ($g['valor'] !== null): ?><div class="trilho" aria-hidden="true"><i style="width:<?= max(.5, 100 * $g['valor'] / $mx) ?>%<?= $g['medidos'] < $t['minimo'] ? ';opacity:.45' : '' ?>"></i></div><?php endif; ?><small><?= $g['medidos'] . ($g['medidos'] === 1 ? ' medido' : ' medidos') ?><?= $g['criados'] > $g['medidos'] ? ', ' . ($g['criados'] - $g['medidos']) . ' a caminho' : '' ?></small></li><?php endforeach; ?></ul>
      <p class="veredicto"><?= $t['situacao'] === 'tem vencedor' ? 'Na frente: <b>' . $h($nomeG($t['vencedor'])) . '</b>.' : ($t['situacao'] === 'empate' ? 'A diferença ainda é pequena. Segue testando.' : 'Faltam pelo menos ' . (int)$t['falta'] . ' vídeos medidos para a primeira resposta.') ?></p></div><?php endforeach; ?></div>

  <div class="cartao" id="fu-sabemos" tabindex="-1"><h3>O que já concluímos</h3><ul class="dicas"><?php $fim = 0; foreach ($FU['testes'] ?? [] as $t) if ($t['situacao'] === 'tem vencedor') { $fim++; $v = $t['vencedor']; echo '<li><b>' . $h($t['nome']) . ':</b> ' . $h($t['id'] === 'aberturas' ? $abertura($v) : ($t['id'] === 'horario' ? 'às ' . str_replace(':00', 'h', $v) : $v)) . ' está na frente.</li>'; }
    foreach ($fraco as [$tp, $q, $v]) { $fim++; echo '<li><b>' . ($tp === 'Deitado' ? 'Deitados' : 'Shorts') . ':</b> quase não são vistos, ' . $q . ' vídeos somam ' . $n($v) . ' views.</li>'; }
    if ($bom) { $fim++; echo '<li><b>Melhor das últimas 3 semanas:</b> ' . $h($bom[0]['titulo']) . ', ' . $dec($bom[0]['x']) . '× o normal.</li>'; }
    foreach (array_slice((array)($REL['decisoes'] ?? []), 0, 4) as $x) { $fim++; echo '<li>' . $h(is_array($x) ? implode(', ', $x) : $x) . '</li>'; }
    if (!$fim) echo '<li>Ainda não há resultado fechado. As conclusões entram aqui sozinhas.</li>'; ?></ul><?php if (!empty($REL['gerado'])): ?><p class="ap" style="margin-bottom:0">As decisões vêm da <a href="#semana">análise da semana</a> de <?= $h(date('d/m', strtotime($REL['gerado']))) ?>.</p><?php endif; ?></div>

  <div class="cartao" id="fu-mudou" tabindex="-1"><h3>O que a gente mudou</h3><?php if (empty($FU['mudancas'])): ?><div class="vazio">Nada registrado ainda.</div><?php endif; ?><ol class="linha-t"><?php foreach ($FU['mudancas'] ?? [] as $m): ?><li><time datetime="<?= $h($m['data']) ?>"><?= $h(substr($br($m['data']), 0, 5)) ?></time><div><h4><?= $h($m['o_que']) ?></h4><p><?= $h($m['por_que']) ?></p><?php if (isset($m['antes'])): $up = $m['depois'] >= $m['antes']; ?><span class="estado <?= $up ? 't-ok' : 't-erro' ?>"><?= $ico($up ? 'sobe' : 'cai') ?><span>Vídeo do meio foi de <?= $n($m['antes']) ?> para <?= $n($m['depois']) ?> views</span></span><?php else: ?><span class="estado t-atencao"><?= $ico('s-hora') ?><span><?= $m['data'] > $hoje ? 'começa em ' . substr($br($m['data']), 0, 5) : 'medindo o resultado' ?></span></span><?php endif; ?></div></li><?php endforeach; ?></ol><p class="ap" style="margin-bottom:0">O resultado compara os 7 dias antes com os 7 depois. Se várias mudanças caem na mesma semana, o número é do conjunto.</p></div>

  <div class="cartao" id="fu-diario" tabindex="-1"><h3>Dia a dia</h3><?php if (empty($FU['diario'])): ?><div class="vazio">O diário começa no primeiro vídeo publicado.</div><?php else: $mxd = max(1, ...array_map(fn($x) => (float)$x['meio'], $FU['diario'])); ?><div class="rolar" tabindex="0" role="region" aria-label="Diário dos testes"><table class="diario"><thead><tr><th scope="col">Dia</th><th scope="col" class="esq">Vídeo do meio</th><th scope="col">Vídeos</th><th scope="col">Views</th><th scope="col" class="esq">Melhor do dia</th><th scope="col" class="esq">O que foi testado</th></tr></thead><tbody><?php foreach (array_slice($FU['diario'], 0, 21) as $x): ?><tr><th scope="row"><?= $h(substr($br($x['dia']), 0, 5)) ?><?= empty($x['fechado']) ? '<br><small>ainda subindo</small>' : '' ?></th><td class="esq"><div class="mb"><i style="width:<?= max(1, 100 * (float)$x['meio'] / $mxd) ?>%"></i></div><?= $x['meio'] === null ? '–' : $n($x['meio']) . ' views' ?></td><td><?= (int)$x['videos'] ?></td><td><?= $n($x['views']) ?></td><td class="esq"><?php if ($x['melhor']): ?><a href="https://youtu.be/<?= rawurlencode($x['melhor']['id']) ?>" target="_blank" rel="noopener"><?= $h($x['melhor']['titulo']) ?></a><br><small><?= $n($x['melhor']['views']) ?> views</small><?php endif; ?></td><td class="esq"><?= $h(implode(', ', $x['formatos'])) ?><?= $x['aberturas'] ? '<br><small>Aberturas: ' . $h(implode(', ', array_map($abertura, $x['aberturas']))) . '</small>' : '' ?></td></tr><?php endforeach; ?></tbody></table></div><?php endif; ?></div>
</section>

<!-- POSSÍVEIS VIRAIS + REFERÊNCIAS -->
<?php $VIR = array_slice($base['virais'] ?? [], 0, 14, true); $IDE = $base['ideias'] ?? []; $FON = $estado['fontes'] ?? []; $chaves = array_keys($VIR);
// o que a estrutura do título usa (só para entender; a história é sempre nossa)
$truque = function ($t) { foreach (['/\bcidade\b/iu' => 'Cidade com regra absurda', '/^e se|what if/iu' => '“E se” com regra impossível', '/\bpov\b/iu' => 'POV: você dentro da cena', '/falt(a|am) \d|minutos|horas|dias/iu' => 'Contagem e prazo', '/não |nao |nunca/iu' => 'Aviso ou proibição', '/\bparte ?\d/iu' => 'História em partes', '/\?/u' => 'Pergunta aberta', '/r\$|\d{2,}/iu' => 'Número que espanta', '/descobr|segredo|por trás/iu' => 'Segredo revelado'] as $r => $n) if (preg_match($r, $t)) return $n; return 'Situação do dia a dia'; }; ?>
<section class="aba" id="aba-radar" aria-labelledby="t-ra">
  <div class="cab"><div><h2 id="t-ra">Possíveis virais</h2><p class="sub">O que está explodindo agora no nicho deste canal, com números reais de cada rede. A gente usa a estrutura, nunca copia a história.</p></div></div>
  <div class="fontes"><?php foreach (['youtube' => 'YouTube', 'tiktok' => 'TikTok', 'instagram' => 'Instagram'] as $r => $rn): $f = $FON[$r] ?? []; $ok = !empty($f['quando']) && empty($f['falhou']); ?><span><?= $ico($r) ?><span><b><?= $rn ?></b><small class="<?= $ok ? '' : 't-atencao' ?>"><?= $ok ? 'lido em ' . $h(date('d/m \à\s H:i', strtotime($f['quando']))) . (isset($f['lidos']) ? ', ' . (int)$f['lidos'] . ' perfis' : '') : 'sem leitura: a rede não liberou' ?></small></span></span><?php endforeach; ?></div>
  <?php if (!$VIR): ?><div class="vazio">A primeira busca do dia ainda não terminou.</div><?php else: ?>
  <div class="filtros"><select id="vdia" aria-label="Dia"><?php foreach ($chaves as $i => $dt): ?><option value="<?= $h($dt) ?>"><?= $dt === $hoje ? 'Hoje' : $semana($dt) ?>, <?= $h(substr($br($dt), 0, 5)) ?></option><?php endforeach; ?></select><div class="seg" role="group" aria-label="Rede"><?php foreach (['' => 'Todas', 'youtube' => 'YouTube', 'tiktok' => 'TikTok', 'instagram' => 'Instagram'] as $k => $r): ?><button type="button" data-vrede="<?= $k ?>" aria-pressed="<?= $k === '' ? 'true' : 'false' ?>"><?= $r ?></button><?php endforeach; ?></div></div>
  <?php foreach ($chaves as $i => $dt): $antes = array_column($VIR[$chaves[$i + 1] ?? ''] ?? [], 'link'); ?>
  <div class="vdia" data-dia="<?= $h($dt) ?>" <?= $i ? 'hidden' : '' ?>>
    <?php if (!empty($IDE[$dt])): ?><div class="cab"><h3 class="h22">Nossas ideias a partir deles</h3></div><div class="ideias"><?php foreach ($IDE[$dt] as $x): ?><article class="cartao"><h4><?= $h($x['titulo'] ?? '') ?></h4><p><?= $h($x['ideia'] ?? '') ?></p><p class="ap"><b class="claro">Por que pode pegar:</b> <?= $h($x['por_que'] ?? '') ?></p><?php if (!empty($x['base']['link']) && str_starts_with($x['base']['link'], 'https://')): ?><a class="mini" href="<?= $h($x['base']['link']) ?>" target="_blank" rel="noopener"><?= $ico(in_array($x['base']['rede'] ?? '', ['tiktok', 'instagram']) ? $x['base']['rede'] : 'youtube') ?><span>Inspirada na estrutura deste, com <?= $kilo((float)($x['base']['views'] ?? 0)) ?> views</span></a><?php endif; ?></article><?php endforeach; ?></div><?php endif; ?>
    <div class="cab"><h3 class="h22">O que está explodindo</h3></div>
    <?php $lista = array_values(array_filter($VIR[$dt], fn($v) => str_starts_with($v['link'] ?? '', 'https://'))); usort($lista, fn($a, $b) => [isset($ANA[$b['link']]), isset($FEITOS[$chaveV($b['link'])])] <=> [isset($ANA[$a['link']]), isset($FEITOS[$chaveV($a['link'])])]); ?>
    <div class="virais"><?php foreach ($lista as $v): $rd = $redeDe($v['link']); $an = $ANA[$v['link']] ?? null; $ff = $FEITOS[$chaveV($v['link'])] ?? null; $tit = trim(preg_replace('/#\S+/u', '', $v['titulo'] ?? '')) ?: ($v['titulo'] ?? ''); ?><article class="viral" data-rede="<?= $rd ?>"><?= $capaV($v, ($antes && !in_array($v['link'], $antes, true)) ? '<b class="pos">Novo</b>' : '') ?><div class="txt"><p class="xis"><b><?= $n($v['vezes_a_media'] ?? 0) ?>×</b> o normal <?= $rd === 'youtube' ? 'do canal' : 'do perfil' ?></p><h4><a href="<?= $h($v['link']) ?>" target="_blank" rel="noopener"><?= $h($tit) ?></a></h4>
      <?php if ($ff): [$fc, $fd] = $ff; ?><p class="virou"><?= $ico('s-ok') ?><span>Virou o nosso <b><?= $h($fd['lenda'] ?? '') ?></b>, <?= $fd['data'] >= $hoje ? 'sai' : 'saiu' ?> <?= $h(substr($br($fd['data']), 0, 5)) ?> às <?= $h(str_replace(':00', 'h', $fd['hora'] ?? '')) ?></span></p><?php endif; ?>
      <?php if ($an): ?><p><b class="claro">Por que pegou:</b> <?= $h($an['porque'] ?? '') ?></p><details class="raiox"><summary>Capa, título, hashtag e música</summary><dl><?php foreach (['capa' => 'Capa', 'titulo' => 'Título', 'hashtags' => 'Hashtags', 'musica' => 'Som', 'usar' => 'O que a gente usa'] as $k => $r): if (!empty($an[$k])): ?><dt><?= $r ?></dt><dd><?= $h($an[$k]) ?></dd><?php endif; endforeach; ?></dl></details>
      <?php else: ?><small><?= $h($truque($v['titulo'] ?? '')) ?>. <?= !empty($v['hashtags']) ? $h(implode(' ', array_slice($v['hashtags'], 0, 3))) : 'Sem hashtag' ?><?= !empty($v['som']) ? ($v['som'] === 'próprio' ? '. Som próprio' : '. Som: ' . $h($v['som'])) : '' ?></small><?php endif; ?>
      <?php if (!$ff): ?><button type="button" class="bt quero" data-canal="<?= $C['tag'] ?>" data-link="<?= $h($v['link']) ?>" data-ideia="<?= $h(mb_substr($tit, 0, 120)) ?>">Fazer no nosso canal</button><?php endif; ?></div></article><?php endforeach; ?></div>
    <p class="vazio semrede" hidden>Nada desta rede neste dia.</p>
  </div><?php endforeach; ?>
  <p class="ap">“117×” quer dizer que o vídeo fez 117 vezes as views normais de quem postou. Entram vídeos recentes do nicho, todo dia. No TikTok e no Instagram lemos uma lista fixa de perfis, porque essas redes não deixam procurar por assunto.</p>
  <?php endif; ?>
  <?php if ($RAD): ?><details class="tab cartao"><summary>Canais de história longa que acompanhamos, por views por hora</summary>
  <p class="sub">Os vídeos que mais crescem nos canais de referência, em views por hora · atualizado <?= $h(date('d/m H:i', strtotime($RAD['atualizado'] ?? 'now'))) ?></p>
  <?php if (!empty($RAD['analise'])): $A = $RAD['analise']; ?>
  <div class="cartao"><h3>Engenharia reversa do dia</h3>
    <?php if (!empty($A['resumo'])): ?><p><?= $h($A['resumo']) ?></p><?php endif; ?>
    <?php foreach (['porque_viralizou' => 'Por que viralizou', 'padroes' => 'Padrões que se repetem', 'nossa_versao' => 'O que virou vídeo nosso'] as $k => $rot): if (empty($A[$k])) continue; ?>
      <h3><?= $rot ?></h3><ul class="dicas"><?php foreach ((array)$A[$k] as $x): ?><li><?= $h(is_array($x) ? implode(' — ', $x) : $x) ?></li><?php endforeach; ?></ul>
    <?php endforeach; ?></div>
  <?php endif; ?>
  <div class="cartao"><h3>Views por hora (top 10)</h3><?= $barras(array_map(fn($v) => [$v['titulo'] ?? '', (float)($v['por_hora'] ?? 0)], array_slice($RAD['top'] ?? [], 0, 10))) ?></div>
  <div class="cal" style="margin-top:12px">
  <?php foreach (array_slice($RAD['top'] ?? [], 0, 15) as $v): ?>
    <article class="dia">
      <?php if (!empty($v['thumb']) && str_starts_with($v['thumb'], 'https://i.ytimg.com/')): ?><div class="capa"><img src="<?= $h($v['thumb']) ?>" alt="" loading="lazy"></div><?php else: ?><div class="capa"><?= $h($v['formato'] ?? '') ?></div><?php endif; ?>
      <small><?= $h($v['formato'] ?? '') ?> · <?= $n($v['por_hora'] ?? 0) ?> views/hora · <?= $n($v['views'] ?? 0) ?> no total</small>
        <b><?= $h($v['titulo'] ?? '') ?></b><small><?= $h($v['canal'] ?? '') ?></small>
        <div class="links"><?php if (!empty($v['link']) && str_starts_with($v['link'], 'https://youtu.be/')): ?><a href="<?= $h($v['link']) ?>" target="_blank" rel="noopener">Ver no YouTube</a><?php endif; ?></div>
    </article>
  <?php endforeach; ?></div></details>
  <?php endif; ?>
</section>

<!-- TESTES DE TENDÊNCIA: nichos da semana (radar/tendencias.json), resultado calculado por funil.mjs -->
<?php $TEN = array_reverse($base['tendencias'] ?? []); $atual = array_values(array_filter($TEN, fn($s) => $s['inicio'] <= date('Y-m-d', strtotime('+1 day'))))[0] ?? ($TEN[0] ?? null);
  $VER = ['manter' => ['Deu certo: continua', 't-ok', 'sobe'], 'trocar' => ['Não pegou: sai na segunda', 't-erro', 'cai'], 'mais uma semana' => ['Mais uma semana de teste', 't-atencao', 's-hora'], 'medindo' => ['Medindo', 't-atencao', 's-hora']]; ?>
<section class="aba" id="aba-tendencias" aria-labelledby="t-te">
  <div class="cab"><div><h2 id="t-te">Testes de tendência</h2><p class="sub">Toda semana testamos nichos novos que estão explodindo no radar. O que passa do nosso normal continua. O que não passa é trocado na segunda-feira.</p></div></div>
  <?php if (!$atual): ?><div class="vazio">O primeiro teste deste canal ainda não foi montado.</div><?php else: ?>
  <div class="cab"><h3 class="h22">Semana de <?= $h(substr($br($atual['inicio']), 0, 5)) ?> a <?= $h(substr($br($atual['fim']), 0, 5)) ?></h3></div>
  <div class="ideias"><?php foreach ($atual['nichos'] as $t): [$rt, $cl, $ic] = $VER[$t['veredito']] ?? $VER['medindo']; ?><article class="cartao"><span class="estado <?= $cl ?>"><?= $ico($ic) ?><span><?= $rt ?></span></span><h4><?= $h($t['nome']) ?></h4><p><?= $h($t['por_que'] ?? '') ?></p><p class="ap"><b class="claro">Exemplo nosso:</b> <?= $h($t['exemplo'] ?? '') ?></p>
    <div class="trio"><div><b><?= (int)$t['criados'] ?></b><span>vídeos</span></div><div><b><?= $n($t['views'] ?? 0) ?></b><span>views medidas</span></div><div><b><?= $t['vezes'] === null ? '–' : $dec($t['vezes']) . '×' ?></b><span>o normal</span></div></div>
    <?php if (!empty($t['videos'])): ?><ul class="lista"><?php foreach ($t['videos'] as $v): ?><li><span class="cresce"><?php if (!empty($v['id'])): ?><a href="https://youtu.be/<?= rawurlencode($v['id']) ?>" target="_blank" rel="noopener"><?= $h($v['titulo'] ?? '') ?></a><?php else: ?><?= $h($v['titulo'] ?? '') ?><?php endif; ?><small><?= $h(date('d/m \à\s H\h', strtotime($v['quando']))) ?><?= $v['longo'] ? ', deitado' : ', em pé' ?><?= $v['views'] === null ? '' : ', ' . $n($v['views']) . ' views' ?></small></span></li><?php endforeach; ?></ul><?php endif; ?>
    <?php foreach ($t['base'] ?? [] as $b): if (str_starts_with($b, 'https://')): ?><a class="mini" href="<?= $h($b) ?>" target="_blank" rel="noopener"><?= $ico($redeDe($b)) ?><span>Ver o viral que deu a ideia</span></a><?php endif; endforeach; ?></article><?php endforeach; ?></div>
  <div class="cartao"><h3>Como a conta é feita</h3><ul class="dicas"><li>O vídeo entra na conta depois de 2 dias no ar.</li><li>Com 2 vídeos medidos sai a decisão: 1,3 vez o nosso normal ou mais, continua; abaixo de 0,8, troca.</li><li>No Lendas (15h em pé, 16h deitado) e no Nico (18h em pé, 21h deitado), um vídeo extra nasce do viral mais forte, nos dias com vaga. No Juca, o teste entra na história das 18h.</li></ul></div>
  <?php $velhas = array_filter($TEN, fn($s) => $s['inicio'] < $atual['inicio']); if ($velhas): ?><div class="cartao"><h3>Semanas anteriores</h3><div class="rolar" tabindex="0" role="region" aria-label="Semanas anteriores"><table><thead><tr><th scope="col">Nicho</th><th scope="col">Semana</th><th scope="col">Vídeos</th><th scope="col">Views</th><th scope="col">Contra o normal</th><th scope="col" class="esq">Resultado</th></tr></thead><tbody><?php foreach ($velhas as $s) foreach ($s['nichos'] as $t): ?><tr><th scope="row"><?= $h($t['nome']) ?></th><td><?= $h(substr($br($s['inicio']), 0, 5)) ?></td><td><?= (int)$t['criados'] ?></td><td><?= $n($t['views'] ?? 0) ?></td><td><?= $t['vezes'] === null ? '–' : $dec($t['vezes']) . '×' ?></td><td class="esq"><?= $h(($VER[$t['veredito']] ?? $VER['medindo'])[0]) ?></td></tr><?php endforeach; ?></tbody></table></div></div><?php endif; endif; ?>
</section>

<!-- ANÁLISE DA SEMANA: calculada na hora com os números do YouTube -->
<?php $daSemana = []; foreach ([['Em pé', $shorts], ['Deitado', $longos]] as [$tp, $l]) { $vs = array_column($l, 'views'); sort($vs); $meio = $vs ? $vs[intdiv(count($vs), 2)] : 0; foreach ($l as $v) if (strtotime($v['publicado'] ?? '2000-01-01') > time() - 7 * 86400) $daSemana[] = $v + ['tp' => $tp, 'x' => $meio >= 20 ? $v['views'] / $meio : null]; }
  usort($daSemana, fn($a, $b) => $b['views'] <=> $a['views']); $vAnt = $v7 - $vDif; $mud = $vAnt > 0 ? round(100 * $vDif / $vAnt) : null; $porId = []; foreach ($dias as $d) if ($i = $ytId($d)) $porId[$i] = $d;
  $grupo = function ($f) use ($daSemana, $porId) { $g = []; foreach ($daSemana as $v) { $k = $f($porId[$v['id']] ?? null, $v); if ($k) { $g[$k][] = $v['views']; } } $o = []; foreach ($g as $k => $l) $o[] = [$k, round(array_sum($l) / count($l)), count($l) . (count($l) === 1 ? ' vídeo' : ' vídeos')]; usort($o, fn($a, $b) => $b[1] <=> $a[1]); return $o; };
  $vidCard = fn($v) => '<article class="vid">' . $capa(['situacao' => 'publicado', 'tipo' => $v['tp'] === 'Deitado' ? 'longo' : 'curto', 'links' => ['youtube' => 'https://youtu.be/' . $v['id']], 'gancho' => $v['titulo']] + array_intersect_key($porId[$v['id']] ?? [], ['formato' => 1])) . '<div class="txt"><p class="xis"><b>' . $n($v['views']) . '</b> views</p><h4><a href="https://youtu.be/' . rawurlencode($v['id']) . '" target="_blank" rel="noopener">' . $h($v['titulo']) . '</a></h4><small>' . $v['tp'] . ($v['x'] !== null ? ', ' . $dec($v['x']) . '× o normal' : '') . (isset($v['retencao_pct']) ? ', assistem ' . round(min(100, $v['retencao_pct'])) . '%' : '') . '</small></div></article>'; ?>
<section class="aba" id="aba-semana" aria-labelledby="t-se">
  <div class="cab"><div><h2 id="t-se">Análise da semana</h2><p class="sub">Os últimos 7 dias do <?= $h($C['nome']) ?> no YouTube, atualizados sozinhos.</p></div></div>
  <?php if (!$serieDia && !$daSemana): ?><div class="vazio">O YouTube ainda não liberou os números deste canal.</div><?php else: ?>
  <div class="resumo-s"><p><?= $mud === null ? 'Ainda não há uma semana anterior para comparar.' : ($mud >= 0 ? 'O canal subiu ' : 'O canal caiu ') . '<b>' . abs($mud) . '%</b> em relação à semana anterior.' ?><?php if ($daSemana): ?> O vídeo mais visto foi <b><?= $h($daSemana[0]['titulo']) ?></b>, com <?= $n($daSemana[0]['views']) ?> views.<?php endif; ?></p></div>
  <div class="numeros"><?php $med = $daSemana ? array_sum(array_column($daSemana, 'views')) / count($daSemana) : 0; foreach ([['Views em 7 dias', $n($v7), 'olho'], ['Inscritos novos', $mais($s7), 'gente'], ['Vídeos publicados', count($daSemana), 'play'], ['Média por vídeo novo', $n($med), 'grafico']] as [$r, $v, $i]): ?><div class="num"><span class="r"><?= $ico($i) . $r ?></span><b><?= $v ?></b></div><?php endforeach; ?></div>
  <div class="cartao"><div class="topo-c"><h3>Views por dia, nas duas últimas semanas</h3><div class="leg"><span><i style="background:var(--a)"></i>Semana anterior</span><span><i style="background:var(--b)"></i>Esta semana</span></div></div><div class="graf" data-graf="rede" data-rede="semana"></div></div>
  <?php if ($daSemana): ?><div class="cab"><h3 class="h22">Os mais vistos da semana</h3></div><div class="vids"><?php foreach (array_slice($daSemana, 0, 4) as $v) echo $vidCard($v); ?></div>
  <div class="duas"><div class="cartao"><h3>Qual formato rendeu mais</h3><?= $barras($grupo(fn($d, $v) => $d['formato'] ?? null), ' views') ?></div><div class="cartao"><h3>Qual horário rendeu mais</h3><?= $barras($grupo(fn($d, $v) => isset($d['hora']) ? 'Às ' . str_replace(':00', 'h', $d['hora']) : null), ' views') ?></div></div>
  <p class="ap">Média de views por vídeo publicado nestes 7 dias. Com 1 ou 2 vídeos, leia como pista.</p><?php endif; ?>
  <?php $LIC = $estado['viral']['canais'][$cn] ?? []; if ($LIC): ?><div class="cartao licao" style="--c:var(--canal)"><div class="tres" style="margin-top:0"><?php foreach (['certo' => ['Funcionou', 't-ok', 'sobe'], 'errado' => ['Não funcionou', 't-erro', 'cai']] as $q => [$rt, $cl, $ic]): ?><div><h3 class="com-ico"><span class="<?= $cl ?>"><?= $ico($ic) ?></span><?= $rt ?></h3><ul><?php foreach ($LIC[$q] ?? [] as $v): ?><li><b><?= $h($v['titulo'] ?? '') ?></b><small><?= $h($v['numero'] ?? '') ?></small><?= $h($v['por_que'] ?? '') ?></li><?php endforeach; ?></ul></div><?php endforeach; ?><div><h3 class="com-ico"><span class="t-atencao"><?= $ico('ideia') ?></span>Na próxima semana</h3><ul><?php foreach ($LIC['fazer'] ?? [] as $v): ?><li><?= $h($v) ?></li><?php endforeach; ?></ul></div></div></div><?php endif; endif; ?>
</section>

<!-- REFERÊNCIAS que o dono mandou, separadas por canal (radar/referencias-dono.json); os links enviados pela Conversa entram sozinhos -->
<?php $GR = $estado['referencias'] ?? []; $jaTem = array_column(array_merge(...array_map(fn($g) => $g['itens'] ?? [], $GR)), 'link');
foreach ($todasRefs as $r) if (preg_match('#^https?://#', $r['link'] ?? '') && !in_array($r['link'], $jaTem, true)) {
  $k = preg_match('/^\[(NICO|JUCA|TODOS)\]/', $r['nota'] ?? '', $m) ? strtolower($m[1]) : 'lendas'; $i = array_search($k, array_column($GR, 'id'), true);
  if ($i === false) { $GR[] = ['id' => $k, 'nome' => $CANAIS[$k]['nome'] ?? 'Todos os canais', 'itens' => []]; $i = count($GR) - 1; }
  array_unshift($GR[$i]['itens'], ['data' => $r['criado'] ?? '', 'nome' => 'Enviada pelo painel', 'link' => $r['link'], 'o_que' => trim(preg_replace('/^\[\w+\]\s*/', '', $r['nota'] ?? ''))]);
} ?>
<section class="aba" id="aba-videosref" aria-labelledby="t-vr">
  <?php $VR = []; foreach ($GR as $g) { foreach ($g['videos'] ?? [] as $v) $VR[$v['link']] = $v + ['g' => $g['id'], 'meu' => 1]; foreach ($g['itens'] as $x) if ($tocador($x['link']) && !isset($VR[$x['link']])) $VR[$x['link']] = ['titulo' => $x['o_que'] ?: $x['nome'], 'autor' => $x['nome'], 'link' => $x['link'], 'g' => $g['id'], 'meu' => 1]; }
    foreach (['lendas' => $estado, 'nico' => $estado['nico'] ?? [], 'juca' => $estado['juca'] ?? [], 'shop' => ['virais' => $estado['viraisShop'] ?? []]] as $k => $b0) { $ult = array_values($b0['virais'] ?? [])[0] ?? []; usort($ult, fn($a, $b) => ($b['views'] ?? 0) <=> ($a['views'] ?? 0)); foreach (array_slice($ult, 0, 8) as $v) if ($tocador($v['link'] ?? '')) $VR[$v['link']] ??= $v + ['g' => $k]; }
    $GN = array_column($GR, 'nome', 'id') + ['lendas' => 'Lendas do Brasil', 'nico' => 'Grana com Nico', 'juca' => 'Vai Que, Juca', 'shop' => 'TikTok Shop']; ?>
  <div class="cab"><div><h2 id="t-vr">Vídeos de referência</h2><p class="sub">Toque em um vídeo para assistir aqui mesmo. São os que você mandou, os mais vistos dos perfis que você mandou e os que o radar achou.</p></div><a class="bt-l" href="#viral">Mandar outro vídeo</a></div>
  <div class="filtros"><div class="seg" role="group" aria-label="Nicho"><button type="button" data-vg="" aria-pressed="true">Todos</button><?php foreach ($GN as $k => $r): ?><button type="button" data-vg="<?= $k ?>" aria-pressed="false"><?= $r ?></button><?php endforeach; ?></div><div class="seg" role="group" aria-label="De onde veio"><button type="button" data-vm="" aria-pressed="true">Todos</button><button type="button" data-vm="1" aria-pressed="false">Você mandou</button><button type="button" data-vm="0" aria-pressed="false">Radar</button></div></div>
  <div class="vids" id="vrs"><?php foreach ($VR as $v): $tit = trim(preg_replace('/#\S+/u', '', $v['titulo'] ?? '')) ?: 'Vídeo'; ?><article class="vid" data-g="<?= $h($v['g']) ?>" data-m="<?= (int)!empty($v['meu']) ?>"><button type="button" class="toca" data-toca="<?= $h($tocador($v['link'])) ?>" data-link="<?= $h($v['link']) ?>" aria-label="Assistir: <?= $h($tit) ?>"><?= $capaV($v, '<b class="play">' . $ico('play') . '</b>') ?></button><div class="txt"><h4><?= $h(mb_strimwidth($tit, 0, 90, '…')) ?></h4><small><?= $h($GN[$v['g']] ?? '') ?><?= !empty($v['autor']) ? ', ' . $h($v['autor']) : '' ?></small></div></article><?php endforeach; ?></div>
  <p class="vazio" id="vr-nada" hidden>Nenhum vídeo com esse filtro.</p>
  <h3 class="h22" id="vr-perfis">Perfis e sites que você mandou</h3>
  <div id="vrp"><?php foreach ($GR as $g): $li = array_filter($g['itens'], fn($x) => str_starts_with($x['link'], 'https://')); if (!$li) continue; ?><section data-g="<?= $h($g['id']) ?>"><h4><?= $h($g['nome']) ?></h4><ul><?php foreach ($li as $x): ?><li><a href="<?= $h($x['link']) ?>" target="_blank" rel="noopener"><?= $ico($redeDe($x['link'])) ?><span><b><?= $h($x['nome']) ?></b><small><?= $h($x['o_que']) ?></small></span></a></li><?php endforeach; ?></ul></section><?php endforeach; ?></div>
  <dialog class="tela-v" id="tela-v" aria-label="Vídeo de referência"><div class="quadro"></div><div class="com-ico"><a class="bt-l" target="_blank" rel="noopener">Abrir na rede</a><form method="dialog"><button class="bt">Fechar</button></form></div></dialog>
</section>
<section class="aba" id="aba-referencias" aria-labelledby="t-rf">
  <div class="cab"><div><h2 id="t-rf">O que aprendemos</h2><p class="sub">O que cada grupo de referências ensina e onde já usamos. Usamos o jeito de contar, nunca a história.</p></div><a class="bt-l" href="#videosref"><?= $ico('play') ?>Ver os vídeos</a></div>
  <?php if (!$GR): ?><div class="vazio">Nenhuma referência guardada ainda.</div><?php endif; ?>
  <?php foreach ($GR as $g): $cor = $CANAIS[$g['id']]['cor'] ?? '#cbbbe0'; $tira = array_slice(array_filter($g['videos'] ?? [], fn($v) => $tocador($v['link'])), 0, 4); ?>
  <article class="aula" style="--c:<?= $cor ?>"><header><h3><?= $h($g['nome']) ?></h3><?php if (!empty($g['usado'])): ?><p><b><?= $h($g['titulo_usado'] ?? 'Já usamos em') ?>:</b> <?= $h($g['usado']) ?></p><?php endif; ?>
      <div class="minis"><?php foreach ($g['itens'] as $x): if (!str_starts_with($x['link'], 'https://')) continue; ?><a class="mini" href="<?= $h($x['link']) ?>" target="_blank" rel="noopener"><?= $ico($redeDe($x['link'])) ?><span><?= $h($x['nome']) ?></span></a><?php endforeach; ?></div></header>
    <?php if (!empty($g['aprende'])): ?><ul class="regras"><?php foreach ($g['aprende'] as $x): ?><li><?= $ico('s-ok') ?><span><?= $h($x) ?></span></li><?php endforeach; ?></ul><?php endif; ?>
    <?php if ($tira): ?><div class="tira"><?php foreach ($tira as $v): ?><button type="button" class="toca" data-toca="<?= $h($tocador($v['link'])) ?>" data-link="<?= $h($v['link']) ?>" aria-label="Assistir: <?= $h($v['titulo'] ?? '') ?>"><?= $capaV($v, '<b class="play">' . $ico('play') . '</b>') ?></button><?php endforeach; ?></div><?php endif; ?></article><?php endforeach; ?>
</section>

<!-- PAINEL VIRAL: conversa com o Claude, o que deu certo e ideias completas (radar/painel-viral.json) -->
<?php $PV = $estado['viral'] ?? []; $RESP = $estado['respostas'] ?? []; $LEI = $estado['leitura'] ?? [];
  $corDe = fn($k) => $CANAIS[$k]['cor'] ?? '#cbbbe0'; $nomeDe = fn($k) => $CANAIS[$k]['nome'] ?? 'Todos os canais';
  $doCanalN = fn($k) => ($k === 'lendas' ? $estado : ($estado[$k] ?? []))['metricas']['youtube'] ?? []; ?>
<section class="aba" id="aba-viral" aria-labelledby="t-vi">
  <div class="cab"><div><h2 id="t-vi">Painel viral</h2><p class="sub">Mande sua ideia, veja o que funcionou e escolha a próxima história. Vale para os três canais.</p></div></div>
  <nav class="pulos" aria-label="Partes desta tela"><?php foreach (['vi-conversa' => 'Conversa', 'vi-certo' => 'O que deu certo', 'vi-ideias' => 'Ideias prontas', 'vi-porque' => 'Por que viralizou'] as $k => $r): ?><button type="button" data-pula="<?= $k ?>"><?= $r ?></button><?php endforeach; ?></nav>

  <div class="placar"><?php foreach ($CANAIS as $k => $c): $y = $doCanalN($k); $dd = $y['diario'] ?? []; $s7 = $soma(array_slice($dd, -7), 'views'); $a7 = $soma(array_slice($dd, -14, 7), 'views'); $rt = array_filter($y['shorts'] ?? [], fn($v) => isset($v['retencao_pct'])); $fica = $rt ? $soma($rt, 'retencao_pct') / count($rt) : null; $var = $a7 > 0 ? round(100 * ($s7 - $a7) / $a7) : null; ?>
    <a href="?canal=<?= $k ?>#geral" style="--c:<?= $c['cor'] ?>"><span class="n"><?= $h($c['nome']) ?></span><b><?= $n($s7) ?></b><span>views nos últimos 7 dias fechados</span><span class="ap"><?= $var === null ? 'Sem semana anterior para comparar' : ($var >= 0 ? 'Subiu ' : 'Caiu ') . abs($var) . '% sobre os 7 dias de antes' ?></span><span class="ap"><?= $n($y['canal']['inscritos'] ?? 0) ?> inscritos<?= $fica === null ? '' : ', assistem ' . round($fica) . '% de cada Short' ?></span></a>
  <?php endforeach; ?></div>

  <div class="grade" id="vi-conversa" tabindex="-1" style="margin-top:16px">
    <aside class="cartao" style="margin-top:0">
      <h3>Mandar uma ideia</h3>
      <p class="sub" style="margin:0">Escreva do seu jeito: história, link de vídeo, reclamação ou pergunta. O Claude lê e responde aqui, em geral em até 2 horas.</p>
      <form id="form-ref">
        <label for="ref-canal">Para qual canal?</label>
        <select id="ref-canal" name="canal"><?php foreach ($CANAIS as $k => $c): ?><option value="<?= $c['tag'] ?>" <?= $k === $cn ? 'selected' : '' ?>><?= $h($c['nome']) ?></option><?php endforeach; ?><option value="TODOS">Todos</option></select>
        <input type="hidden" name="tipo" value="lenda">
        <label for="ref-nota">Sua ideia</label>
        <textarea id="ref-nota" name="nota" maxlength="1700" placeholder="Ex.: uma história de um menino que acha o próprio nome numa lápide"></textarea>
        <label for="ref-link">Link do vídeo (se tiver)</label>
        <input id="ref-link" name="link" type="url" inputmode="url" placeholder="https://">
        <button class="bt" type="submit" id="ref-enviar">Enviar ideia</button>
        <div class="aviso" id="ref-aviso" role="status"></div>
        <p class="ap" style="margin:0"><b class="claro">Atenção:</b> a ideia passa por um arquivo público do projeto. Não escreva senha, telefone nem nome de pessoas.</p>
      </form>
    </aside>
    <div>
      <h3 style="margin-bottom:12px">Conversa</h3>
      <?php if (!$todasRefs): ?><div class="vazio">Nenhuma conversa ainda. Mande a primeira ideia.</div><?php endif; ?>
      <ol class="conversa"><?php foreach (array_slice($todasRefs, 0, 40) as $r): $nt = (string)($r['nota'] ?? ''); $k = preg_match('/^\[(LENDAS|NICO|JUCA|TODOS)\]\s*/', $nt, $m) ? strtolower($m[1]) : 'lendas'; $nt = $m ? substr($nt, strlen($m[0])) : $nt; $rp = $RESP[$r['id'] ?? ''] ?? $r['resposta'] ?? ''; ?>
        <li><div class="eu"><small style="color:<?= $corDe($k) ?>"><?= $h($nomeDe($k)) ?>, <?= $h(date('d/m \à\s H:i', strtotime($r['criado'] ?? 'now'))) ?></small><?= nl2br($h($nt)) ?><?php if (preg_match('#^https?://#', $r['link'] ?? '')): ?> <a href="<?= $h($r['link']) ?>" target="_blank" rel="noopener">Abrir o link</a><?php endif; ?></div>
          <?php if ($rp): ?><div class="ele"><small>Claude</small><?= nl2br($h($rp)) ?></div><?php elseif (($r['status'] ?? 'nova') === 'nova'): ?><div class="ele espera"><?= $ico('s-hora') ?>Esperando a resposta</div><?php endif; ?></li>
      <?php endforeach; ?></ol>
    </div>
  </div>

  <div class="cab" id="vi-certo" tabindex="-1"><div><h3 class="h22">O que deu certo e o que não deu</h3><?php if (!empty($PV['resumo'])): ?><p class="sub"><?= $h($PV['resumo']) ?></p><?php endif; ?></div><?php if (!empty($PV['quando'])): ?><small>Analisado em <?= $h(date('d/m \à\s H:i', strtotime($PV['quando']))) ?></small><?php endif; ?></div>
  <?php if (empty($PV['canais'])): ?><div class="vazio">A primeira análise ainda não chegou.</div><?php endif; ?>
  <?php foreach ($CANAIS as $k => $c): if (empty($PV['canais'][$k])) continue; $x = $PV['canais'][$k]; ?>
  <details class="cartao licao" style="--c:<?= $c['cor'] ?>" <?= $k === $cn ? 'open' : '' ?>><summary><?= $h($c['nome']) ?></summary><div class="tres">
    <?php foreach (['certo' => ['Deu certo', 't-ok', 'sobe'], 'errado' => ['Não deu certo', 't-erro', 'cai']] as $q => [$rt, $cl, $ic]): ?><div><h4 class="com-ico"><span class="<?= $cl ?>"><?= $ico($ic) ?></span><?= $rt ?></h4><ul><?php foreach ($x[$q] ?? [] as $v): ?><li><b><?= $h($v['titulo'] ?? '') ?></b><small><?= $h($v['numero'] ?? '') ?></small><?= $h($v['por_que'] ?? '') ?></li><?php endforeach; ?></ul></div><?php endforeach; ?>
    <div><h4 class="com-ico"><span class="t-atencao"><?= $ico('ideia') ?></span>O que vamos fazer</h4><ul><?php foreach ($x['fazer'] ?? [] as $v): ?><li><?= $h($v) ?></li><?php endforeach; ?></ul></div>
  </div></details><?php endforeach; ?>

  <div class="cab" id="vi-ideias" tabindex="-1"><div><h3 class="h22">Ideias prontas</h3><p class="sub">Gostou de uma? Toque em “Quero essa” e ela entra na frente das outras.</p></div></div>
  <?php if (empty($PV['ideias'])): ?><div class="vazio">As ideias aparecem aqui depois da próxima análise.</div><?php endif; ?>
  <div class="ideias"><?php foreach ($PV['ideias'] ?? [] as $x): $k = $x['canal'] ?? 'lendas'; ?><article class="cartao" style="--canal:<?= $corDe($k) ?>"><small style="color:<?= $corDe($k) ?>;font-weight:700"><?= $h($nomeDe($k)) ?></small><h4><?= $h($x['titulo'] ?? '') ?></h4><p><?= $h($x['historia'] ?? '') ?></p>
    <details><summary>Ver a virada e o final</summary><p><b>Virada:</b> <?= $h($x['virada'] ?? '') ?></p><p><b>Final:</b> <?= $h($x['final'] ?? '') ?></p></details>
    <p class="ap"><b class="claro">Por que pode pegar:</b> <?= $h($x['por_que'] ?? '') ?></p>
    <button type="button" class="bt quero" data-canal="<?= $h($CANAIS[$k]['tag'] ?? 'TODOS') ?>" data-ideia="<?= $h($x['titulo'] ?? '') ?>">Quero essa</button></article><?php endforeach; ?></div>

  <div class="cab" id="vi-porque" tabindex="-1"><div><h3 class="h22">Por que viralizou</h3><p class="sub">Vídeos de outros canais que o radar ouviu inteiros. Usamos a construção, nunca a história.</p></div></div>
  <?php if (!$LEI): ?><div class="vazio">O radar ainda está ouvindo os primeiros vídeos.</div><?php endif; ?>
  <div class="duas"><?php foreach ($LEI as $v): $vir = array_values(array_filter($v['partes'] ?? [], fn($p) => !empty($p['virada']))); ?><article class="cartao leitura"><small><?= $h($v['autor'] ?? '') ?>, <?= $n($v['views'] ?? 0) ?> views<?= !empty($v['vezes_a_media']) ? ', ' . $dec($v['vezes_a_media'], 0) . ' vezes o normal dele' : '' ?></small><h4><?= $h($v['titulo'] ?? '') ?></h4>
    <p>Começa assim: <b>“<?= $h($v['primeira_frase'] ?? '') ?>…”</b></p>
    <p class="ap">Dura <?= (int)($v['duracao_s'] ?? 0) ?> segundos, troca de imagem <?= $dec($v['cortes_por_minuto'] ?? 0, 0) ?> vezes por minuto e fala como “<?= $h($v['conta_como'] ?? '') ?>”.<?php if ($vir): ?> A história vira aos <?= $h(implode(', ', array_map(fn($p) => (int)$p['s'], array_slice($vir, 0, 5)))) ?> segundos.<?php endif; ?></p>
    <?php if (str_starts_with($v['link'] ?? '', 'https://')): ?><a href="<?= $h($v['link']) ?>" target="_blank" rel="noopener">Ver o vídeo</a><?php endif; ?></article><?php endforeach; ?></div>
</section>

</main>

<script type="application/json" id="dados"><?= json_encode($DADOS, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) ?></script>
<script>
const $$ = (s, r = document) => [...r.querySelectorAll(s)], parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- telas (os endereços antigos continuam valendo) ----------
const VELHAS = { posts: 'calendario', longos: 'shorts', virais: 'radar', testes: 'funil', refs: 'viral' };
function abre() {
  let id = location.hash.slice(1); if (id === 'conteudo') return;
  if (id === 'longos') document.querySelector('[data-mostra=tipo-longo]').click();
  id = VELHAS[id] || id; if (!document.getElementById('aba-' + id)) id = 'geral';
  $$('[data-aba]').forEach((a) => a.dataset.aba === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $$('.aba').forEach((s) => s.classList.toggle('on', s.id === 'aba-' + id));
  folha.close(); scrollTo(0, 0);
}
const folha = document.getElementById('folha'), COR = document.body.style.getPropertyValue('--canal').trim();
document.getElementById('abre-mais').addEventListener('click', () => folha.showModal());
folha.addEventListener('click', (e) => { if (e.target === folha || e.target.closest('a')) folha.close(); });
addEventListener('hashchange', abre);
$$('.canais a').forEach((a) => a.addEventListener('click', () => { a.hash = location.hash; }));
// botões que trocam um bloco pelo outro (hoje/amanhã, Shorts/deitados)
const aperta = (b) => $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === b));
$$('[data-mostra]').forEach((b) => b.addEventListener('click', () => { aperta(b); $$('[data-mostra]', b.parentNode).forEach((x) => { document.getElementById(x.dataset.mostra).hidden = x !== b; }); }));

// atalhos dentro da tela (dias da agenda, partes do funil)
$$('[data-pula]').forEach((b) => b.addEventListener('click', () => { const a = document.getElementById(b.dataset.pula); a.scrollIntoView({ behavior: parado ? 'auto' : 'smooth' }); a.focus({ preventScroll: true }); }));
// possíveis virais: dia + rede
const vdia = document.getElementById('vdia'); let vrede = '';
function virais() {
  $$('.vdia').forEach((d) => { d.hidden = d.dataset.dia !== vdia.value; let tem = 0; $$('.viral', d).forEach((v) => { v.hidden = !!vrede && v.dataset.rede !== vrede; tem += !v.hidden; }); d.querySelector('.semrede').hidden = !!tem; });
}
if (vdia) { vdia.addEventListener('change', virais); $$('[data-vrede]').forEach((b) => b.addEventListener('click', () => { aperta(b); vrede = b.dataset.vrede; virais(); })); virais(); }

// ---------- próximo vídeo ----------
const prox = $$('.slot[data-quando]').find((s) => new Date(s.dataset.quando) > Date.now());
if (prox) {
  const em = document.createElement('em'); prox.classList.add('proximo'); prox.querySelector('.horario').append(em);
  const conta = () => { const m = Math.max(0, Math.round((new Date(prox.dataset.quando) - Date.now()) / 6e4)); em.textContent = 'Próximo: em ' + (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + (m % 60) + ' min'; };
  conta(); setInterval(conta, 3e4);
}
// números grandes contam até o valor, como nos vídeos
if (!parado) $$('[data-conta]').forEach((el) => {
  const fim = el.textContent, v = +fim.replace(/\./g, ''); if (!v) return; const t0 = performance.now();
  (function q(t) { const p = Math.min(1, Math.max(0, (t - t0) / 900)); el.textContent = p < 1 ? Math.round(v * (1 - (1 - p) ** 3)).toLocaleString('pt-BR') : fim; if (p < 1) requestAnimationFrame(q); })(t0);
});

// ---------- gráficos ----------
const D = JSON.parse(document.getElementById('dados').textContent), nb = (x) => x.toLocaleString('pt-BR');
const dm = (d) => d.slice(8) + '/' + d.slice(5, 7), sem = (d) => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(d + 'T12:00').getDay()];
let periodo = 14;
function no(tag, at, pai, txt) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; pai.append(e); return e; }
const redondo = (m) => { const p = 10 ** Math.floor(Math.log10(Math.max(1, m))); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= m); };
function base(el, resumo) {
  const W = el.clientWidth, H = el.clientHeight; el.textContent = '';
  const svg = no('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', tabindex: 0, 'aria-label': resumo }, el);
  const dica = document.createElement('div'); dica.className = 'dica'; dica.setAttribute('role', 'status'); el.append(dica);
  const mostra = (x, y, titulo, linha) => {
    const b = document.createElement('b'); b.textContent = titulo; dica.replaceChildren(b, linha); dica.style.visibility = 'visible';
    dica.style.left = Math.max(0, Math.min(W - dica.offsetWidth, x - dica.offsetWidth / 2)) + 'px'; dica.style.top = (y - dica.offsetHeight - 14 < 0 ? y + 16 : y - dica.offsetHeight - 14) + 'px';
  };
  return { W, H, svg, mostra, some: () => { dica.style.visibility = 'hidden'; } };
}
// mouse, toque e setas do teclado escolhem o ponto i
function escolhe(g, total, acha, vai, sai) {
  let i = total - 1; const some = () => { g.some(); sai(); };
  g.svg.addEventListener('pointermove', (e) => { const r = g.svg.getBoundingClientRect(); vai(i = acha(e.clientX - r.left, e.clientY - r.top)); });
  g.svg.addEventListener('pointerleave', some); g.svg.addEventListener('blur', some); g.svg.addEventListener('focus', () => { if (g.svg.matches(':focus-visible')) vai(i); });
  g.svg.addEventListener('keydown', (e) => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!p) return; e.preventDefault(); vai(i = Math.max(0, Math.min(total - 1, i + p))); });
}
const vazio = (el) => { el.innerHTML = '<div class="vazio">O YouTube ainda não liberou esses números.</div>'; };
const NOMEC = { nico: 'Nico', lendas: 'Lendas', nova: 'Série nova', antigo: 'Formato antigo', agora: 'esta semana', antes: 'semana anterior' };
const DES = {
  views(el) {
    const d = D.diario.slice(-periodo); if (d.length < 2) return vazio(el);
    const soma = d.reduce((s, x) => s + x.views, 0), g = base(el, `Views por dia, últimos ${d.length} dias fechados. Total ${nb(soma)}. Use as setas para ver cada dia.`);
    const E = 52, R = g.W - 14, T = 22, B = g.H - 28, top = redondo(Math.max(...d.map((x) => x.views))), X = (i) => E + (R - E) * i / (d.length - 1), Y = (v) => B - (B - T) * v / top;
    for (const f of [0, .5, 1]) { no('line', { x1: E, x2: R, y1: Y(top * f), y2: Y(top * f), class: 'eixo' }, g.svg); no('text', { x: E - 8, y: Y(top * f) + 4, 'text-anchor': 'end' }, g.svg, nb(top * f)); }
    const passo = Math.ceil(d.length / Math.max(2, Math.floor((R - E) / 70)));
    d.forEach((x, i) => { if ((d.length - 1 - i) % passo === 0) no('text', { x: X(i), y: g.H - 8, 'text-anchor': i === d.length - 1 ? 'end' : 'middle' }, g.svg, dm(x.dia)); });
    const gr = no('linearGradient', { id: 'gv', x1: 0, x2: 0, y1: 0, y2: 1 }, no('defs', {}, g.svg)); no('stop', { offset: 0, 'stop-color': COR, 'stop-opacity': .38 }, gr); no('stop', { offset: 1, 'stop-color': COR, 'stop-opacity': 0 }, gr);
    const L = d.map((x, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(x.views)}`).join('');
    no('path', { d: `${L}L${R} ${B}L${E} ${B}Z`, fill: 'url(#gv)' }, g.svg);
    no('path', { d: L, fill: 'none', stroke: COR, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g.svg);
    const m = d.reduce((a, x, i) => x.views > d[a].views ? i : a, 0);
    no('circle', { cx: X(m), cy: Y(d[m].views), r: 5, fill: COR, stroke: '#23133d', 'stroke-width': 2 }, g.svg);
    no('text', { x: X(m), y: Y(d[m].views) - 10, class: 'forte', 'text-anchor': m > d.length * .85 ? 'end' : m < d.length * .15 ? 'start' : 'middle' }, g.svg, nb(d[m].views));
    const c = no('g', { visibility: 'hidden' }, g.svg), l = no('line', { y1: T, y2: B, stroke: '#cbbbe0' }, c), p = no('circle', { r: 6, fill: '#fff', stroke: COR, 'stroke-width': 3 }, c);
    escolhe(g, d.length, (x) => Math.max(0, Math.min(d.length - 1, Math.round((x - E) / (R - E) * (d.length - 1)))), (i) => { const x = X(i), y = Y(d[i].views); c.setAttribute('visibility', 'visible'); l.setAttribute('x1', x); l.setAttribute('x2', x); p.setAttribute('cx', x); p.setAttribute('cy', y); g.mostra(x, y, nb(d[i].views) + ' views', `${sem(d[i].dia)}, ${dm(d[i].dia)}`); }, () => c.setAttribute('visibility', 'hidden'));
  },
  saldo(el) {
    const d = D.diario.slice(-14); if (!d.length) return vazio(el);
    const g = base(el, `Saldo de inscritos por dia, últimos ${d.length} dias fechados. Total ${nb(d.reduce((s, x) => s + x.saldo, 0))}. Use as setas para ver cada dia.`);
    const T = 20, B = g.H - 26, mx = Math.max(1, ...d.map((x) => x.saldo)), mn = Math.min(0, ...d.map((x) => x.saldo)), Y = (v) => T + (B - T) * (mx - v) / (mx - mn), pw = g.W / d.length, bw = Math.min(24, pw - 2);
    const bs = d.map((x, i) => { const cx = pw * (i + .5), h = Math.abs(Y(x.saldo) - Y(0)), r = Math.min(4, h), s = x.saldo < 0 ? 1 : -1, y0 = Y(0), y1 = y0 + s * h, e = cx - bw / 2, f = cx + bw / 2;
      return no('path', { d: h ? `M${e} ${y0}V${y1 - s * r}Q${e} ${y1} ${e + r} ${y1}H${f - r}Q${f} ${y1} ${f} ${y1 - s * r}V${y0}Z` : `M${e} ${y0}H${f}`, fill: COR }, g.svg); });
    no('line', { x1: 0, x2: g.W, y1: Y(0), y2: Y(0), stroke: '#5a63a8' }, g.svg);
    const m = d.findIndex((x) => x.saldo === mx); if (mx > 0 && m >= 0) no('text', { x: pw * (m + .5), y: T - 6, 'text-anchor': 'middle', class: 'forte' }, g.svg, '+' + mx);
    no('text', { x: 0, y: g.H - 6 }, g.svg, dm(d[0].dia)); no('text', { x: g.W, y: g.H - 6, 'text-anchor': 'end' }, g.svg, dm(d.at(-1).dia));
    escolhe(g, d.length, (x) => Math.max(0, Math.min(d.length - 1, Math.floor(x / pw))), (i) => { bs.forEach((b, k) => b.setAttribute('opacity', k === i ? 1 : .45)); g.mostra(pw * (i + .5), Y(Math.max(0, d[i].saldo)), (d[i].saldo > 0 ? '+' : '') + d[i].saldo + ' inscritos', `${sem(d[i].dia)}, ${dm(d[i].dia)}`); }, () => bs.forEach((b) => b.setAttribute('opacity', 1)));
  },
  rede(el) {
    const l = D.rede[el.dataset.rede], k = l.some((p) => p.v) ? 'v' : 'r', d = l.filter((p) => k === 'r' || p.v).slice(-Math.max(8, Math.floor(el.clientWidth / 16))), un = k === 'v' ? ' views' : ' curtidas e comentários';
    if (!d.length) { el.innerHTML = '<div class="vazio">A rede ainda não informou os números.</div>'; return; }
    const g = base(el, `${d.length} vídeos, do mais antigo ao mais novo. Use as setas para ver cada um.`), E = 52, T = 22, B = g.H - 26, top = redondo(Math.max(...d.map((p) => p[k]))), Y = (v) => B - (B - T) * v / top, pw = (g.W - E) / d.length, bw = Math.min(24, pw - 2);
    for (const f of [0, .5, 1]) { no('line', { x1: E, x2: g.W, y1: Y(top * f), y2: Y(top * f), class: 'eixo' }, g.svg); no('text', { x: E - 8, y: Y(top * f) + 4, 'text-anchor': 'end' }, g.svg, nb(top * f)); }
    const X = (i) => E + pw * (i + .5), bs = d.map((p, i) => { const y = Math.min(B - 1, Y(p[k])), r = Math.min(4, bw / 2, B - y), e = X(i) - bw / 2, f = e + bw; return no('path', { d: `M${e} ${B}V${y + r}Q${e} ${y} ${e + r} ${y}H${f - r}Q${f} ${y} ${f} ${y + r}V${B}Z`, fill: ['nico', 'nova', 'agora'].includes(p.c) ? '#e76624' : '#338ced' }, g.svg); });
    const m = d.reduce((a, p, i) => p[k] > d[a][k] ? i : a, 0); no('text', { x: X(m), y: Y(d[m][k]) - 7, class: 'forte', 'text-anchor': m > d.length * .85 ? 'end' : m < d.length * .15 ? 'start' : 'middle' }, g.svg, nb(d[m][k]));
    no('text', { x: E, y: g.H - 6 }, g.svg, dm(d[0].q.slice(0, 10))); no('text', { x: g.W, y: g.H - 6, 'text-anchor': 'end' }, g.svg, dm(d.at(-1).q.slice(0, 10)));
    escolhe(g, d.length, (x) => Math.max(0, Math.min(d.length - 1, Math.floor((x - E) / pw))), (i) => { bs.forEach((b, j) => b.setAttribute('opacity', j === i ? 1 : .4)); g.mostra(X(i), Y(d[i][k]), nb(d[i][k]) + un, `${d[i].t} · ${NOMEC[d[i].c]}, ${dm(d[i].q.slice(0, 10))}`); }, () => bs.forEach((b) => b.setAttribute('opacity', 1)));
  },
};
const ro = new ResizeObserver((l) => l.forEach((e) => { if (e.contentRect.width) DES[e.target.dataset.graf](e.target); }));
$$('[data-graf]').forEach((el) => ro.observe(el));
$$('[data-periodo]').forEach((b) => b.addEventListener('click', () => { aperta(b); periodo = +b.dataset.periodo; DES.views(document.querySelector('[data-graf=views]')); }));

// ---------- tabelas: ordenar e buscar ----------
$$('table.ord').forEach((t) => $$('thead th', t).forEach((th, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = th.textContent; th.replaceChildren(b);
  b.addEventListener('click', () => {
    const cresce = th.getAttribute('aria-sort') === 'descending' || (!i && !th.hasAttribute('aria-sort')), v = (r) => i ? +r.cells[i].dataset.v : r.cells[0].textContent.trim();
    $$('thead th', t).forEach((x) => { x.removeAttribute('aria-sort'); x.firstChild.textContent = x.firstChild.textContent.replace(/ [↑↓]$/, ''); });
    th.setAttribute('aria-sort', cresce ? 'ascending' : 'descending'); b.textContent += cresce ? ' ↑' : ' ↓';
    t.tBodies[0].append(...[...t.rows].slice(1).sort((x, y) => (i ? v(x) - v(y) : v(x).localeCompare(v(y), 'pt-BR')) * (cresce ? 1 : -1)));
  });
}));
const simples = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// publicados: tipo + busca + ordem, de 24 em 24
const pub = document.getElementById('pub'), busca = document.getElementById('busca'), ordem = document.getElementById('ordem'), maisPub = document.getElementById('mais-pub'); let tipo = '', limite = 24;
function publicados() {
  const q = simples(busca.value.trim()), k = ordem.value, l = $$('.vid', pub).sort((a, b) => k === 'views' ? b.dataset.views - a.dataset.views : b.dataset.quando.localeCompare(a.dataset.quando)); let tem = 0;
  l.forEach((v) => { const ok = (!tipo || v.dataset.tipo === tipo) && simples(v.querySelector('h4').textContent).includes(q); v.hidden = !ok || ++tem > limite; });
  pub.append(...l); maisPub.hidden = tem <= limite; if (l.length) document.getElementById('nada').textContent = tem ? '' : 'Nenhum vídeo com esse filtro.';
}
$$('[data-pub]').forEach((b) => b.addEventListener('click', () => { aperta(b); tipo = b.dataset.pub; limite = 24; publicados(); }));
busca.addEventListener('input', () => { limite = 24; publicados(); }); ordem.addEventListener('change', publicados);
maisPub.addEventListener('click', () => { limite += 24; publicados(); }); publicados();

// ---------- enquete e caixa de ideias ----------
const TAG = '[<?= $C['tag'] ?>] ';
// vídeos de referência: filtro e tocador (o vídeo só carrega depois do toque)
let vg = '', vm = '';
const filtraV = () => { let tem = 0; $$('#vrs .vid').forEach((v) => { v.hidden = !!(vg && v.dataset.g !== vg) || !!(vm && v.dataset.m !== vm); tem += !v.hidden; }); let p = 0; $$('#vrp section').forEach((s) => { s.hidden = !!(vg && s.dataset.g !== vg) || vm === '0'; p += !s.hidden; }); document.getElementById('vr-perfis').hidden = !p; document.getElementById('vr-nada').hidden = !!tem; };
$$('[data-vg]').forEach((b) => b.addEventListener('click', () => { aperta(b); vg = b.dataset.vg; filtraV(); }));
$$('[data-vm]').forEach((b) => b.addEventListener('click', () => { aperta(b); vm = b.dataset.vm; filtraV(); }));
const telaV = document.getElementById('tela-v'), quadro = telaV.querySelector('.quadro'); document.body.append(telaV);
$$('[data-toca]').forEach((b) => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = b.dataset.toca; f.allow = 'autoplay; fullscreen; encrypted-media'; f.title = b.getAttribute('aria-label'); quadro.replaceChildren(f); telaV.querySelector('a').href = b.dataset.link; const im = b.querySelector('img'); telaV.classList.toggle('largo', !!im && im.naturalWidth > im.naturalHeight); telaV.showModal(); }));
telaV.addEventListener('close', () => quadro.replaceChildren());
$$('.quero').forEach((b) => b.addEventListener('click', async () => {
  b.disabled = true; b.textContent = 'Enviando…';
  const fd = new FormData(); fd.set('tipo', 'lenda'); fd.set('nota', `[${b.dataset.canal}] ${b.dataset.link ? 'QUERO A NOSSA VERSÃO DESTE VIRAL' : 'QUERO ESSA IDEIA DO PAINEL'}: ${b.dataset.ideia}`); if (b.dataset.link) fd.set('link', b.dataset.link);
  let ok = false; try { ok = (await (await fetch('api.php?acao=referencia', { method: 'POST', body: fd })).json()).ok; } catch {}
  b.textContent = ok ? 'Pedido enviado' : 'Não enviou. Tocar para tentar de novo'; b.disabled = !!ok;
}));
$$('.voto').forEach((b) => b.addEventListener('click', async () => {
  const av = document.getElementById('voto-aviso'); av.textContent = 'Enviando voto…';
  const fd = new FormData(); fd.set('tipo', 'lenda'); fd.set('nota', TAG + 'VOTO: ' + b.dataset.voto);
  try { const j = await (await fetch('api.php?acao=referencia', { method: 'POST', body: fd })).json(); av.textContent = j.ok ? 'Voto registrado: ' + b.dataset.voto : 'Não deu: ' + (j.erro || 'erro'); }
  catch { av.textContent = 'Falhou a conexão. Tente de novo.'; }
}));
document.getElementById('form-ref').addEventListener('submit', async (e) => {
  e.preventDefault();
  const aviso = document.getElementById('ref-aviso'), bt = document.getElementById('ref-enviar');
  bt.disabled = true; aviso.textContent = 'Enviando…';
  try {
    const fd = new FormData(e.target); fd.set('nota', `[${fd.get('canal')}] ` + (fd.get('nota') || '')); fd.delete('canal');
    if (!e.target.nota.value.trim() && !e.target.link.value) { aviso.textContent = 'Escreva a ideia ou cole um link.'; bt.disabled = false; return; }
    const j = await (await fetch('api.php?acao=referencia', { method: 'POST', body: fd })).json();
    if (j.ok) { aviso.textContent = 'Enviada. A resposta aparece aqui.'; setTimeout(() => location.reload(), 900); }
    else aviso.textContent = 'Não deu: ' + (j.erro || 'erro');
  } catch { aviso.textContent = 'Falhou a conexão. Tente de novo.'; }
  bt.disabled = false;
});
abre();
</script>
<?php endif; ?>
</body>
</html>
