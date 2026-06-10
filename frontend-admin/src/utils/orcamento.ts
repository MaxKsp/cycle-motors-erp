import { api } from '../services/api'

/** Gera e abre o orçamento formal em nova janela para impressão/PDF */
export async function imprimirOrcamento(osId: string) {
  const osResp = await api.get(`/ordens-servico/${osId}`)
  const os = osResp.data

  const [clienteResp, motoResp] = await Promise.all([
    api.get(`/clientes/${os.clienteId}`).catch(() => ({ data: null })),
    api.get(`/motos/${os.motoId}`).catch(() => ({ data: null })),
  ])

  const cliente = clienteResp.data
  const moto    = motoResp.data

  const fmtMoeda = (v: number | string) =>
    Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const fmtData = (d?: string) => {
    if (!d) return '—'
    return new Date(d.includes('T') ? d : d + 'T00:00:00').toLocaleDateString('pt-BR')
  }

  const itensServico = (os.itensServico ?? []) as Array<{
    descricao: string; valorUnitario: number; quantidade: number; subtotal: number
  }>
  const itensPeca = (os.itensPeca ?? []) as Array<{
    descricao: string; valorUnitario: number; quantidade: number; subtotal: number
  }>

  const linhasServico = itensServico.map(i => `
    <tr>
      <td>${i.descricao}</td>
      <td class="center">${i.quantidade}</td>
      <td class="right">${fmtMoeda(i.valorUnitario)}</td>
      <td class="right">${fmtMoeda(i.subtotal)}</td>
    </tr>`).join('')

  const linhasPeca = itensPeca.map(i => `
    <tr>
      <td>${i.descricao}</td>
      <td class="center">${i.quantidade}</td>
      <td class="right">${fmtMoeda(i.valorUnitario)}</td>
      <td class="right">${fmtMoeda(i.subtotal)}</td>
    </tr>`).join('')

  const nomeCliente    = cliente?.nome     ?? 'Cliente'
  const emailCliente   = cliente?.email    ?? ''
  const telefoneCliente = cliente?.telefone ?? ''
  const cpfCliente     = cliente?.cpf      ?? ''

  const motoModelo = moto ? `${moto.marca ?? ''} ${moto.modelo ?? ''}`.trim() : '—'
  const motoAno    = moto?.ano ? String(moto.ano) : ''
  const motoPlaca  = moto?.placa ?? ''
  const motoCor    = moto?.cor   ?? ''
  const motoKm     = moto?.kmAtual ? Number(moto.kmAtual).toLocaleString('pt-BR') + ' km' : ''

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Orçamento #${osId.slice(0, 8).toUpperCase()} — Cycle Motors</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:Arial,sans-serif;font-size:11pt;color:#1a1a1a;background:#fff;padding:24px}
    @media print{body{padding:0}.no-print{display:none!important}}

    .header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #C62828;padding-bottom:16px;margin-bottom:24px}
    .brand{display:flex;align-items:center;gap:12px}
    .brand-logo{width:48px;height:48px;background:#C62828;border-radius:10px;display:flex;align-items:center;justify-content:center;color:white;font-size:26px;font-weight:bold;flex-shrink:0}
    .brand-name{font-size:22pt;font-weight:bold;color:#C62828;line-height:1}
    .brand-sub{font-size:9pt;color:#666;margin-top:3px}
    .doc-info{text-align:right}
    .doc-title{font-size:18pt;font-weight:bold;color:#C62828}
    .doc-num{font-size:10pt;color:#555;margin-top:4px}
    .doc-date{font-size:9pt;color:#888;margin-top:2px}

    .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px}
    .info-box{border:1px solid #e0e0e0;border-radius:8px;padding:12px}
    .info-box h3{font-size:9pt;font-weight:bold;color:#C62828;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid #f0f0f0}
    .info-row{display:flex;gap:8px;margin-bottom:3px;font-size:10pt}
    .info-label{color:#777;min-width:72px;flex-shrink:0}
    .info-value{font-weight:500}

    .section-title{font-size:10pt;font-weight:bold;color:#333;text-transform:uppercase;letter-spacing:.4px;margin-bottom:6px;display:flex;align-items:center;gap:6px}
    .section-title::before{content:'';display:inline-block;width:4px;height:14px;background:#C62828;border-radius:2px}

    table{width:100%;border-collapse:collapse;margin-bottom:20px;font-size:10.5pt}
    thead tr{background:#1a1a1a;color:#fff}
    thead th{padding:8px 10px;font-size:9.5pt;font-weight:600;text-align:left}
    th.center,td.center{text-align:center}
    th.right,td.right{text-align:right}
    tbody tr:nth-child(even){background:#f9f9f9}
    tbody td{padding:7px 10px;border-bottom:1px solid #eee}

    .totals{display:flex;justify-content:flex-end;margin-bottom:24px}
    .totals-box{width:280px;border:1px solid #ddd;border-radius:8px;overflow:hidden}
    .total-row{display:flex;justify-content:space-between;padding:8px 14px;border-bottom:1px solid #f0f0f0;font-size:10.5pt}
    .total-row:last-child{background:#1a1a1a;color:#fff;border:none;font-size:12pt;font-weight:bold}
    .total-row:last-child .tval{color:#f5c518}

    .queixa-box{border:1px solid #e0e0e0;border-radius:8px;padding:12px;margin-bottom:20px;background:#fafafa}
    .queixa-label{font-size:9pt;color:#888;margin-bottom:4px;font-weight:600;text-transform:uppercase;letter-spacing:.4px}

    .assinaturas{display:grid;grid-template-columns:1fr 1fr;gap:60px;margin-top:48px;padding-top:16px}
    .assinatura{text-align:center}
    .assinatura-linha{border-top:1px solid #aaa;padding-top:6px;font-size:9pt;color:#555}

    .footer{margin-top:32px;padding-top:12px;border-top:1px solid #eee;text-align:center;font-size:8.5pt;color:#aaa;line-height:1.6}

    .print-btn{position:fixed;top:16px;right:16px;background:#C62828;color:#fff;border:none;border-radius:8px;padding:10px 20px;font-size:11pt;font-weight:bold;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2)}
    .print-btn:hover{background:#a82020}
  </style>
</head>
<body>
  <button class="no-print print-btn" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>

  <div class="header">
    <div class="brand">
      <div class="brand-logo">C</div>
      <div>
        <div class="brand-name">Cycle Motors</div>
        <div class="brand-sub">Especialista em Motocicletas</div>
      </div>
    </div>
    <div class="doc-info">
      <div class="doc-title">ORÇAMENTO</div>
      <div class="doc-num">N.º ${osId.slice(0, 8).toUpperCase()}</div>
      <div class="doc-date">Emitido em ${fmtData(new Date().toISOString())}</div>
      ${os.previsaoEntrega ? `<div class="doc-date">Previsão de entrega: ${fmtData(os.previsaoEntrega)}</div>` : ''}
    </div>
  </div>

  <div class="info-grid">
    <div class="info-box">
      <h3>Cliente</h3>
      <div class="info-row"><span class="info-label">Nome</span><span class="info-value">${nomeCliente}</span></div>
      ${cpfCliente ? `<div class="info-row"><span class="info-label">CPF</span><span class="info-value">${cpfCliente}</span></div>` : ''}
      ${telefoneCliente ? `<div class="info-row"><span class="info-label">Telefone</span><span class="info-value">${telefoneCliente}</span></div>` : ''}
      ${emailCliente ? `<div class="info-row"><span class="info-label">E-mail</span><span class="info-value">${emailCliente}</span></div>` : ''}
    </div>
    <div class="info-box">
      <h3>Motocicleta</h3>
      <div class="info-row"><span class="info-label">Modelo</span><span class="info-value">${motoModelo}${motoAno ? ' ' + motoAno : ''}</span></div>
      ${motoPlaca ? `<div class="info-row"><span class="info-label">Placa</span><span class="info-value">${motoPlaca}</span></div>` : ''}
      ${motoCor   ? `<div class="info-row"><span class="info-label">Cor</span><span class="info-value">${motoCor}</span></div>`   : ''}
      ${motoKm    ? `<div class="info-row"><span class="info-label">Quilômetros</span><span class="info-value">${motoKm}</span></div>` : ''}
    </div>
  </div>

  <div class="queixa-box">
    <div class="queixa-label">Queixa do cliente</div>
    <div>${os.queixaCliente}</div>
    ${os.diagnostico ? `
    <div style="margin-top:10px">
      <div class="queixa-label">Diagnóstico técnico</div>
      <div>${os.diagnostico}</div>
    </div>` : ''}
  </div>

  ${itensServico.length > 0 ? `
  <div class="section-title">Serviços</div>
  <table>
    <thead>
      <tr>
        <th>Descrição</th>
        <th class="center" style="width:55px">Qtd.</th>
        <th class="right"  style="width:120px">Unit. (R$)</th>
        <th class="right"  style="width:120px">Total (R$)</th>
      </tr>
    </thead>
    <tbody>${linhasServico}</tbody>
  </table>` : ''}

  ${itensPeca.length > 0 ? `
  <div class="section-title">Peças e Materiais</div>
  <table>
    <thead>
      <tr>
        <th>Descrição</th>
        <th class="center" style="width:55px">Qtd.</th>
        <th class="right"  style="width:120px">Unit. (R$)</th>
        <th class="right"  style="width:120px">Total (R$)</th>
      </tr>
    </thead>
    <tbody>${linhasPeca}</tbody>
  </table>` : ''}

  <div class="totals">
    <div class="totals-box">
      ${itensServico.length > 0 ? `<div class="total-row"><span>Serviços</span><span class="tval">${fmtMoeda(os.valorServicos)}</span></div>` : ''}
      ${itensPeca.length  > 0 ? `<div class="total-row"><span>Peças</span><span class="tval">${fmtMoeda(os.valorPecas)}</span></div>` : ''}
      <div class="total-row"><span>TOTAL</span><span class="tval">${fmtMoeda(os.valorTotal)}</span></div>
    </div>
  </div>

  <div class="assinaturas">
    <div class="assinatura">
      <div style="height:56px"></div>
      <div class="assinatura-linha">${nomeCliente} — Cliente</div>
    </div>
    <div class="assinatura">
      <div style="height:56px"></div>
      <div class="assinatura-linha">Cycle Motors — Responsável Técnico</div>
    </div>
  </div>

  <div class="footer">
    Este documento é um orçamento e não substitui nota fiscal ou recibo de pagamento.<br/>
    Validade: 15 dias a partir da data de emissão. • Cycle Motors ERP — ${new Date().toLocaleString('pt-BR')}
  </div>
</body>
</html>`

  const win = window.open('', '_blank', 'width=920,height=750,scrollbars=yes')
  if (!win) {
    alert('Permita pop-ups para este site para gerar o orçamento PDF.')
    return
  }
  win.document.write(html)
  win.document.close()
}
