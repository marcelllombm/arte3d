<?php
// Servidor MCP somente leitura da Arte3D (Streamable HTTP, sem sessão). Expõe dados públicos do site.
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Use POST com JSON-RPC 2.0.']);
    exit;
}

const SITE = 'https://arte3dcv.com.br';
const WHATSAPP = '5582996324195';

$servicos = [
    ['nome' => 'Impressão em Lona', 'descricao' => 'Banners, faixas e lonas de alta qualidade para eventos e fachadas.'],
    ['nome' => 'Adesivos Automotivos', 'descricao' => 'Adesivos decorativos, perfurados e envelopamento total para veículos.'],
    ['nome' => 'Fachadas', 'descricao' => 'Fachadas comerciais de ACM, letreiros em 3D e placas luminosas.'],
    ['nome' => 'Impressão em grande formato', 'descricao' => 'Adesivos grandes, backdrops, totens e displays.'],
];
$contato = [
    'nome' => 'Arte3D',
    'telefone' => '(82) 99632-4195',
    'whatsapp' => 'https://wa.me/' . WHATSAPP,
    'email' => 'contato@arte3d.com.br',
    'endereco' => 'R. União dos Palmares, 63 - Planalto, Arapiraca - AL, 57308-210',
    'horario' => 'Segunda a sexta, das 8h às 18h',
    'instagram' => 'https://www.instagram.com/arte3dcv/',
];
$vazio = ['type' => 'object', 'properties' => new stdClass(), 'additionalProperties' => false];
$ferramentas = [
    ['name' => 'listar_servicos', 'description' => 'Lista os serviços de comunicação visual da Arte3D.', 'inputSchema' => $vazio],
    ['name' => 'obter_contato', 'description' => 'Telefone, WhatsApp, e-mail, endereço e horário de atendimento.', 'inputSchema' => $vazio],
    ['name' => 'iniciar_orcamento', 'description' => 'Gera um link de WhatsApp com a mensagem de orçamento para revisão humana. Não envia a mensagem.',
     'inputSchema' => ['type' => 'object', 'properties' => [
        'servico' => ['type' => 'string', 'description' => 'Serviço desejado.'],
        'detalhes' => ['type' => 'string', 'description' => 'Medidas, material, local ou prazo (opcional).'],
     ], 'required' => ['servico'], 'additionalProperties' => false]],
];

function enviar($dados) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function erro($id, $codigo, $mensagem) {
    enviar(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $codigo, 'message' => $mensagem]]);
}
function texto($valor) {
    return ['content' => [['type' => 'text', 'text' => json_encode($valor, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]]];
}

$corpo = file_get_contents('php://input', false, null, 0, 65536);
$req = json_decode($corpo, true);
if (!is_array($req) || ($req['jsonrpc'] ?? '') !== '2.0' || !isset($req['method'])) {
    erro(null, -32600, 'Requisição JSON-RPC inválida.');
}
$id = $req['id'] ?? null;
$metodo = $req['method'];
$params = is_array($req['params'] ?? null) ? $req['params'] : [];

if ($id === null) { http_response_code(202); exit; } // notificações

switch ($metodo) {
    case 'initialize':
        enviar(['jsonrpc' => '2.0', 'id' => $id, 'result' => [
            'protocolVersion' => $params['protocolVersion'] ?? '2025-06-18',
            'capabilities' => ['tools' => ['listChanged' => false]],
            'serverInfo' => ['name' => 'arte3d', 'title' => 'Arte3D', 'version' => '1.0.0'],
            'instructions' => 'Consulta serviços e contato da Arte3D, comunicação visual em Arapiraca - AL. Nenhuma ferramenta envia mensagens.',
        ]]);
    case 'ping':
        enviar(['jsonrpc' => '2.0', 'id' => $id, 'result' => new stdClass()]);
    case 'tools/list':
        enviar(['jsonrpc' => '2.0', 'id' => $id, 'result' => ['tools' => $ferramentas]]);
    case 'tools/call':
        $nome = $params['name'] ?? '';
        $args = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
        if ($nome === 'listar_servicos') {
            enviar(['jsonrpc' => '2.0', 'id' => $id, 'result' => texto(array_map(function ($s) {
                return $s + ['url' => SITE . '/#servicos'];
            }, $servicos))]);
        }
        if ($nome === 'obter_contato') {
            enviar(['jsonrpc' => '2.0', 'id' => $id, 'result' => texto($contato)]);
        }
        if ($nome === 'iniciar_orcamento') {
            $servico = trim((string)($args['servico'] ?? ''));
            $detalhes = trim((string)($args['detalhes'] ?? ''));
            if ($servico === '' || strlen($servico) > 200 || strlen($detalhes) > 1000) {
                erro($id, -32602, 'Informe o serviço (até 200 caracteres) e, se quiser, detalhes (até 1000).');
            }
            $msg = 'Olá! Gostaria de um orçamento de ' . $servico . '.' . ($detalhes !== '' ? ' ' . $detalhes : '');
            enviar(['jsonrpc' => '2.0', 'id' => $id, 'result' => texto([
                'link' => 'https://wa.me/' . WHATSAPP . '?text=' . rawurlencode($msg),
                'aviso' => 'A mensagem só é enviada se a pessoa abrir o link e confirmar no WhatsApp.',
            ])]);
        }
        erro($id, -32602, 'Ferramenta desconhecida.');
    default:
        erro($id, -32601, 'Método não suportado.');
}
