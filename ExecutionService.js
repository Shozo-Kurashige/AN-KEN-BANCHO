// ==========================================
// ExecutionService.gs
// 実績、差異理由、変更・追加工事の管理
// ==========================================

/**
 * 承認（ロック）時に見積明細から「実績」シートへ予実用初期データを生成する（スナップショット）
 * ※ 二重生成防止：案件ID + 見積明細ID が既存の場合はスキップ
 */
function createActualsSnapshot(projectId) {
  try {
    // 1. 対象案件の見積明細一覧を取得
    const estimateItems = Repository.findByField(CONFIG.SHEETS.ESTIMATE_ITEMS, "案件ID", projectId) || [];
    if (estimateItems.length === 0) {
      return createSuccess({ createdCount: 0, message: "見積明細が存在しません" });
    }

    // 2. 既存の実績データを取得して、登録済みの「見積明細ID」を把握
    const existingActuals = Repository.findByField(CONFIG.SHEETS.ACTUALS, "案件ID", projectId) || [];
    const existingItemIds = new Set(existingActuals.map(a => a.見積明細ID));

    let createdCount = 0;
    const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm:ss");

    // 3. 未登録の見積明細のみ初期レコードを作成
    estimateItems.forEach(item => {
      const itemId = item.明細ID;
      if (!existingItemIds.has(itemId)) {
        const record = {
          実績ID: generateId('ACT'),
          案件ID: projectId,
          見積明細ID: itemId,
          工種ID: item.工種ID,
          予定人工: item.予定人工 || 0, // 見積明細の予定人工（数量とは別概念）
          実績人工: "",             // 初期値は空欄（未入力）
          更新日時: now
        };
        Repository.insert(CONFIG.SHEETS.ACTUALS, record);
        createdCount++;
      }
    });

    return createSuccess({ createdCount: createdCount });
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 予実タブ用の一括データ取得
 */
function getTabActualsData(projectId) {
  try {
    const actuals = Repository.findByField(CONFIG.SHEETS.ACTUALS, "案件ID", projectId) || [];
    const varianceEvents = Repository.findByField(CONFIG.SHEETS.VARIANCE_EVENTS, "案件ID", projectId) || [];
    
    return createSuccess({
      actuals: actuals,
      varianceEvents: varianceEvents
    });
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 実績データ単体の取得
 */
function getActuals(projectId) {
  try {
    return createSuccess(Repository.findByField(CONFIG.SHEETS.ACTUALS, "案件ID", projectId));
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 実績データの保存・更新
 */
function saveActual(data) {
  try {
    data.更新日時 = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm:ss");
    let result;
    if (data.実績ID) {
      result = Repository.update(CONFIG.SHEETS.ACTUALS, "実績ID", data.実績ID, data);
    } else {
      data.実績ID = generateId('ACT');
      result = Repository.insert(CONFIG.SHEETS.ACTUALS, data);
    }
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 差異イベントの取得
 */
function getVarianceEvents(projectId) {
  try {
    return createSuccess(Repository.findByField(CONFIG.SHEETS.VARIANCE_EVENTS, "案件ID", projectId));
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 差異イベントの保存
 */
function saveVarianceEvent(data) {
  try {
    data.イベントID = data.イベントID || generateId('VAR');
    data.登録日時 = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm:ss");
    const result = Repository.insert(CONFIG.SHEETS.VARIANCE_EVENTS, data);
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 変更工事の取得
 */
function getChangeOrders(projectId) {
  try {
    return createSuccess(Repository.findByField(CONFIG.SHEETS.CHANGE_ORDERS, "案件ID", projectId));
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 変更工事の保存
 */
function saveChangeOrder(data) {
  try {
    let result;
    if (data.変更ID) {
      result = Repository.update(CONFIG.SHEETS.CHANGE_ORDERS, "変更ID", data.変更ID, data);
    } else {
      data.変更ID = generateId('CHG');
      data.発生日 = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm:ss");
      result = Repository.insert(CONFIG.SHEETS.CHANGE_ORDERS, data);
    }
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}