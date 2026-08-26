// ==========================================
// BillingService.gs
// 請求管理
// ==========================================

function getInvoice(projectId) {
  try {
    const invoices = Repository.findByField(CONFIG.SHEETS.INVOICES, "案件ID", projectId);
    return createSuccess(invoices.length ? invoices[0] : null);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function saveInvoice(data) {
  try {
    const existing = Repository.findByField(CONFIG.SHEETS.INVOICES, "案件ID", data.案件ID);
    let result;
    if (existing.length) {
      result = Repository.update(CONFIG.SHEETS.INVOICES, "案件ID", data.案件ID, data);
    } else {
      result = Repository.insert(CONFIG.SHEETS.INVOICES, data);
    }
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function calculateFinalInvoice(projectId) {
  try {
    const invoiceResp = getInvoice(projectId);
    if (!invoiceResp.success || !invoiceResp.data) throw new Error("請求データがありません");
    
    const invoice = invoiceResp.data;
    const initial = Number(invoice["当初契約額"]) || 0;
    const diff = Number(invoice["変更増減額"]) || 0; // 追加工事額 - 減額・値引き
    const finalAmount = initial + diff;
    
    // 更新
    const result = Repository.update(CONFIG.SHEETS.INVOICES, "案件ID", projectId, { "最終請求額": finalAmount });
    
    // プロジェクト本体の請求予定額も更新
    Repository.update(CONFIG.SHEETS.PROJECTS, "案件ID", projectId, { "請求予定額": finalAmount });

    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}
// ==========================================
// BillingService.gs (追記)
// ==========================================

/**
 * 承認後に当初契約額を確定し、Invoicesレコードを生成する
 */
function createInitialInvoice(projectId, estimateAmount) {
  try {
    const existing = Repository.findByField(CONFIG.SHEETS.INVOICES, "案件ID", projectId);
    if (existing.length) {
      throw new Error("既に当初契約額が確定しています");
    }

    const data = {
      案件ID: projectId,
      当初契約額: estimateAmount,
      変更増減額: 0,
      最終請求額: estimateAmount,
      請求ステータス: "未請求",
      入金ステータス: "未入金"
    };
    
    const result = Repository.insert(CONFIG.SHEETS.INVOICES, data);
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}