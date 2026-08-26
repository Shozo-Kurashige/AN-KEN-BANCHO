// ==========================================
// ProjectService.gs (遅延読み込み対応 API整理)
// ==========================================

function getProjects() {
  const start = new Date().getTime();
  try {
    const data = Repository.findAll(CONFIG.SHEETS.PROJECTS);
    const end = new Date().getTime();
    Logger.log(`[API_END] getProjects: ${end - start}ms`);
    return createSuccess(data);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 案件基本情報のみを取得 (遅延読み込み対応用)
 */
function getProjectHeader(projectId) {
  const start = new Date().getTime();
  Logger.log(`[API_START] getProjectHeader(${projectId})`);
  try {
    const project = Repository.findByField(CONFIG.SHEETS.PROJECTS, "案件ID", projectId)[0];
    if (!project) throw new Error("案件が見つかりません");
    
    const end = new Date().getTime();
    Logger.log(`[API_END] getProjectHeader(${projectId}): ${end - start}ms`);
    return createSuccess({ project: project });
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.NOT_FOUND, e.message);
  }
}

/**
 * 【非推奨】フロントエンドからの呼び出しを廃止予定。
 * 既存処理への影響を避けるため構造は残すが、段階的に利用を停止する。
 */
function getProjectDetail(projectId) {
  const start = new Date().getTime();
  try {
    const project = Repository.findByField(CONFIG.SHEETS.PROJECTS, "案件ID", projectId)[0];
    if (!project) return createError(CONFIG.ERROR_CODES.NOT_FOUND, "案件が見つかりません");

    const detail = {
      project: project,
      conditions: Repository.findByField(CONFIG.SHEETS.CONDITIONS, "案件ID", projectId),
      issues: Repository.findByField(CONFIG.SHEETS.ISSUES, "案件ID", projectId),
      estimateItems: Repository.findByField(CONFIG.SHEETS.ESTIMATE_ITEMS, "案件ID", projectId),
      estimateReasons: Repository.findByField(CONFIG.SHEETS.ESTIMATE_REASONS, "案件ID", projectId),
      approvals: Repository.findByField(CONFIG.SHEETS.APPROVALS, "案件ID", projectId),
      actuals: Repository.findByField(CONFIG.SHEETS.ACTUALS, "案件ID", projectId),
      varianceEvents: Repository.findByField(CONFIG.SHEETS.VARIANCE_EVENTS, "案件ID", projectId),
      changeOrders: Repository.findByField(CONFIG.SHEETS.CHANGE_ORDERS, "案件ID", projectId),
      invoices: Repository.findByField(CONFIG.SHEETS.INVOICES, "案件ID", projectId)[0] || null,
      reviews: Repository.findByField(CONFIG.SHEETS.REVIEWS, "案件ID", projectId),
      relatedProjects: Repository.findByField(CONFIG.SHEETS.RELATED_PROJECTS, "案件ID", projectId)
    };
    const end = new Date().getTime();
    Logger.log(`[API_END] getProjectDetail (Deprecated): ${end - start}ms`);
    return createSuccess(detail);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 概要タブからの案件基本情報の更新
 */
function updateProjectInfo(projectId, data) {
  try {
    const result = Repository.update(CONFIG.SHEETS.PROJECTS, "案件ID", projectId, data);
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 現況データの更新
 */
function updateProjectCondition(conditionId, data) {
  try {
    const result = Repository.update(CONFIG.SHEETS.CONDITIONS, "現況ID", conditionId, data);
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 問題点（課題）データの更新
 */
function updateProjectIssue(issueId, data) {
  try {
    const result = Repository.update(CONFIG.SHEETS.ISSUES, "課題ID", issueId, data);
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

// ==========================================
// タブ別データ取得API (遅延読み込み用)
// ==========================================

function getTabConditionsData(projectId) {
  const start = new Date().getTime();
  try {
    const data = {
      conditions: Repository.findByField(CONFIG.SHEETS.CONDITIONS, "案件ID", projectId),
      issues: Repository.findByField(CONFIG.SHEETS.ISSUES, "案件ID", projectId),
      relatedProjects: Repository.findByField(CONFIG.SHEETS.RELATED_PROJECTS, "案件ID", projectId)
    };
    const end = new Date().getTime();
    Logger.log(`[API_END] getTabConditionsData: ${end - start}ms`);
    return createSuccess(data);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function getTabEstimateData(projectId) {
  const start = new Date().getTime();
  try {
    const data = {
      estimateItems: Repository.findByField(CONFIG.SHEETS.ESTIMATE_ITEMS, "案件ID", projectId),
      estimateReasons: Repository.findByField(CONFIG.SHEETS.ESTIMATE_REASONS, "案件ID", projectId)
    };
    const end = new Date().getTime();
    Logger.log(`[API_END] getTabEstimateData: ${end - start}ms`);
    return createSuccess(data);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function getTabActualsData(projectId) {
  const start = new Date().getTime();
  try {
    const data = {
      actuals: Repository.findByField(CONFIG.SHEETS.ACTUALS, "案件ID", projectId),
      varianceEvents: Repository.findByField(CONFIG.SHEETS.VARIANCE_EVENTS, "案件ID", projectId)
    };
    const end = new Date().getTime();
    Logger.log(`[API_END] getTabActualsData: ${end - start}ms`);
    return createSuccess(data);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function getTabChangeOrdersData(projectId) {
  const start = new Date().getTime();
  try {
    const data = {
      changeOrders: Repository.findByField(CONFIG.SHEETS.CHANGE_ORDERS, "案件ID", projectId)
    };
    const end = new Date().getTime();
    Logger.log(`[API_END] getTabChangeOrdersData: ${end - start}ms`);
    return createSuccess(data);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function getTabBillingData(projectId) {
  const start = new Date().getTime();
  try {
    const data = {
      invoices: Repository.findByField(CONFIG.SHEETS.INVOICES, "案件ID", projectId)[0] || null,
      changeOrders: Repository.findByField(CONFIG.SHEETS.CHANGE_ORDERS, "案件ID", projectId)
    };
    const end = new Date().getTime();
    Logger.log(`[API_END] getTabBillingData: ${end - start}ms`);
    return createSuccess(data);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function getTabReviewData(projectId) {
  const start = new Date().getTime();
  try {
    const data = {
      reviews: Repository.findByField(CONFIG.SHEETS.REVIEWS, "案件ID", projectId),
      estimateReasons: Repository.findByField(CONFIG.SHEETS.ESTIMATE_REASONS, "案件ID", projectId),
      varianceEvents: Repository.findByField(CONFIG.SHEETS.VARIANCE_EVENTS, "案件ID", projectId)
    };
    const end = new Date().getTime();
    Logger.log(`[API_END] getTabReviewData: ${end - start}ms`);
    return createSuccess(data);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

// ==========================================
// 承認・見積理由関連API
// ==========================================

/**
 * 承認履歴と見積サマリーを取得する（承認タブ用）
 */
function fetchApprovalData(projectId) {
  try {
    const history = Repository.findByField(CONFIG.SHEETS.APPROVALS, "案件ID", projectId);
    
    // 1. シリアライズエラー防止 ＆ ソート用タイムスタンプ作成
    history.forEach(row => {
      if (row['日時']) {
        const dateObj = new Date(row['日時']);
        // 有効な日付データとしてパースできた場合
        if (!isNaN(dateObj.getTime())) {
           // ソート用の数値を一時的に持たせる
           row['_timestamp'] = dateObj.getTime();
           // フロントエンド送信用に強制的に文字列へ変換
           row['日時'] = Utilities.formatDate(dateObj, Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm:ss");
        } else {
           // 万が一パースできない文字列だった場合のフェイルセーフ
           row['_timestamp'] = 0;
           row['日時'] = String(row['日時']);
        }
      } else {
        row['_timestamp'] = 0;
      }
    });

    // 2. 作成したタイムスタンプを使って安全に降順ソート
    history.sort((a, b) => b['_timestamp'] - a['_timestamp']);
    
    // 3. 通信量を減らすため、フロントに不要な一時データを削除
    history.forEach(row => delete row['_timestamp']);

    return createSuccess({
      history: history
    });
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 承認または差戻のアクションを処理する
 */
function processApproval(data) {
  try {
    const { 案件ID, 判定, 担当者, コメント, 総見積金額 } = data;
    const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm:ss");

    // 1. 「承認」シートへ履歴を追加
    Repository.insert(CONFIG.SHEETS.APPROVALS, {
      案件ID: 案件ID,
      ステータス: 判定, // "承認" or "差戻"
      承認者: 担当者,
      コメント: コメント || "",
      日時: now
    });

    // 2. 「案件」シートを更新
    const updateData = {};
    if (判定 === "承認") {
      updateData["現在ステータス"] = "着工前";
      updateData["見積金額"] = 総見積金額;
      updateData["請求予定額"] = 総見積金額;

      // 承認確定時に予実管理用の初期スナップショットを自動生成し、結果をログ出力
      const snapshotResult = createActualsSnapshot(案件ID);
      Logger.log('[createActualsSnapshot result] ' + JSON.stringify(snapshotResult));
    } else if (判定 === "差戻") {
      updateData["現在ステータス"] = "見積";
    }
    
    const result = Repository.update(CONFIG.SHEETS.PROJECTS, "案件ID", 案件ID, updateData);
    
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 見積理由データを取得し、フロントエンドの期待する構造（カテゴリごとのオブジェクト）で返す
 */
function fetchReviewComparison(projectId) {
  try {
    // 設定に ESTIMATE_REASONS がない場合のフォールバックとして "見積理由" を直接指定
    const sheetName = (CONFIG.SHEETS && CONFIG.SHEETS.ESTIMATE_REASONS) ? CONFIG.SHEETS.ESTIMATE_REASONS : "見積理由"; 
    const estimateReasons = Repository.findByField(sheetName, "案件ID", projectId);
    
    const comparison = {};
    estimateReasons.forEach(r => {
      const cat = r['理由カテゴリID'] || 'その他';
      if (!comparison[cat]) {
        comparison[cat] = { estimate: [] };
      }
      comparison[cat].estimate.push(r);
    });
    
    return createSuccess(comparison);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}
function testPing() {
  return "通信大成功！";
}